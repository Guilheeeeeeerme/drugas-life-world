using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.RegularExpressions;
using UnityEngine;

namespace Drugas.Domain
{
    public interface IWorldSaveStorage
    {
        string GetItem(string key);
        void SetItem(string key, string value);
        void RemoveItem(string key);
    }

    public sealed class MemoryWorldSaveStorage : IWorldSaveStorage
    {
        readonly Dictionary<string, string> _values = new();

        public string FailWriteKey { get; set; }

        public string GetItem(string key) => _values.TryGetValue(key, out var value) ? value : null;

        public void SetItem(string key, string value)
        {
            if (key == FailWriteKey)
                throw new IOException("Storage quota reached");
            _values[key] = value;
        }

        public void RemoveItem(string key) => _values.Remove(key);
    }

    public sealed class FileWorldSaveStorage : IWorldSaveStorage
    {
        readonly string _directory;

        public FileWorldSaveStorage(string directory) => _directory = directory;

        public string GetItem(string key)
        {
            var path = PathFor(key);
            try
            {
                return File.Exists(path) ? File.ReadAllText(path) : null;
            }
            catch
            {
                return null;
            }
        }

        public void SetItem(string key, string value)
        {
            Directory.CreateDirectory(_directory);
            File.WriteAllText(PathFor(key), value);
        }

        public void RemoveItem(string key)
        {
            var path = PathFor(key);
            if (File.Exists(path))
                File.Delete(path);
        }

        string PathFor(string key) =>
            Path.Combine(_directory, key.Replace(":", ".") + ".json");
    }

    public enum PersistenceOutcome
    {
        ok,
        recovered_backup,
        migrated,
        schema_reject,
        validation_fail,
        write_failed,
        reset_initial,
    }

    public sealed record LoadWorldResult(WorldState World, PersistenceOutcome Outcome);

    public static class Persistence
    {
        public const string WorldSaveKey = "drugas-life-world:save";
        public const string BackupKey = "drugas-life-world:backup";
        public const string QuarantineKey = "drugas-life-world:quarantine";
        public const int SchemaVersion = 2;
        public const int WarningBytes = 512 * 1024;
        public const int HardLimitBytes = 1024 * 1024;

        public static WorldState LoadWorld(string dataDirectory, Func<WorldState> createInitial) =>
            LoadWorld(new FileWorldSaveStorage(dataDirectory), createInitial);

        public static bool SaveWorld(string dataDirectory, WorldState world) =>
            SaveWorld(new FileWorldSaveStorage(dataDirectory), world);

        public static WorldState LoadWorld(IWorldSaveStorage storage, Func<WorldState> createInitial) =>
            LoadWorldWithOutcome(storage, createInitial).World;

        public static bool SaveWorld(IWorldSaveStorage storage, WorldState world) =>
            SaveWorldWithOutcome(storage, world) == PersistenceOutcome.ok;

        public static LoadWorldResult LoadWorldWithOutcome(
            IWorldSaveStorage storage,
            Func<WorldState> createInitial,
            IReadOnlyList<PackManifest> packs = null)
        {
            string primaryRaw;
            string backupRaw;
            try
            {
                primaryRaw = storage.GetItem(WorldSaveKey);
                backupRaw = storage.GetItem(BackupKey);
            }
            catch
            {
                return new LoadWorldResult(createInitial(), PersistenceOutcome.write_failed);
            }

            var primary = TryDecode(primaryRaw, packs);
            if (primary.accepted)
            {
                if (!primary.migrated) return new LoadWorldResult(primary.world, PersistenceOutcome.ok);
                var outcome = SaveWorldWithOutcome(storage, primary.world, packs);
                return new LoadWorldResult(primary.world, outcome == PersistenceOutcome.write_failed ? PersistenceOutcome.write_failed : PersistenceOutcome.migrated);
            }

            Quarantine(storage, primaryRaw);

            var backup = TryDecode(backupRaw, packs);
            if (backup.accepted)
            {
                var outcome = SaveWorldWithOutcome(storage, backup.world, packs);
                return new LoadWorldResult(backup.world, outcome == PersistenceOutcome.write_failed ? PersistenceOutcome.write_failed : PersistenceOutcome.recovered_backup);
            }

            if (primaryRaw != null)
                return new LoadWorldResult(createInitial(), primary.outcome);
            if (backupRaw != null)
                return new LoadWorldResult(createInitial(), backup.outcome);
            return new LoadWorldResult(createInitial(), PersistenceOutcome.reset_initial);
        }

        public static PersistenceOutcome SaveWorldWithOutcome(
            IWorldSaveStorage storage,
            WorldState world,
            IReadOnlyList<PackManifest> packs = null)
        {
            var serialized = SerializeEnvelope(world, packs);
            if (serialized == null) return PersistenceOutcome.validation_fail;
            try
            {
                var current = storage.GetItem(WorldSaveKey);
                if (current != null && TryDecode(current, packs).accepted)
                    storage.SetItem(BackupKey, current);
                else if (!TryDecode(storage.GetItem(BackupKey), packs).accepted)
                    storage.SetItem(BackupKey, serialized);

                storage.SetItem(WorldSaveKey, serialized);
                return PersistenceOutcome.ok;
            }
            catch
            {
                return PersistenceOutcome.write_failed;
            }
        }

        static void Quarantine(IWorldSaveStorage storage, string raw)
        {
            if (raw == null) return;
            try { storage.SetItem(QuarantineKey, raw); } catch { /* recovery continues without a quarantine copy */ }
        }

        static int ByteLength(string raw) => System.Text.Encoding.UTF8.GetByteCount(raw);

        static (bool accepted, WorldState world, bool migrated, PersistenceOutcome outcome) TryDecode(
            string raw, IReadOnlyList<PackManifest> packs)
        {
            packs ??= new[] { Packs.City };
            if (raw == null || ByteLength(raw) > HardLimitBytes)
                return (false, null, false, PersistenceOutcome.validation_fail);
            try
            {
                using var doc = JsonDocument.Parse(raw);
                var root = doc.RootElement;
                if (root.ValueKind != JsonValueKind.Object
                    || !root.TryGetProperty("schemaVersion", out var version)
                    || !version.TryGetInt32(out var schemaVersion))
                    return (false, null, false, PersistenceOutcome.validation_fail);
                if (schemaVersion != 1 && schemaVersion != SchemaVersion)
                    return (false, null, false, PersistenceOutcome.schema_reject);
                if (!root.TryGetProperty("world", out var worldElement))
                    return (false, null, false, PersistenceOutcome.validation_fail);

                var migrated = schemaVersion == 1;
                WorldState world;
                if (migrated)
                {
                    var legacy = WorldJson.Parse(worldElement.GetRawText());
                    var candidate = MigrateWorld(legacy);
                    var candidateJson = WorldJson.Serialize(candidate);
                    using var candidateDoc = JsonDocument.Parse(candidateJson);
                    if (!WorldSaveValidator.IsWorldState(candidateDoc.RootElement, packs)
                        || !WorldSaveValidator.HasValidItemReferences(candidate))
                        return (false, null, false, PersistenceOutcome.validation_fail);
                    world = candidate;
                }
                else
                {
                    if (!WorldSaveValidator.IsWorldState(worldElement, packs)) return (false, null, false, PersistenceOutcome.validation_fail);
                    world = WorldJson.Parse(worldElement.GetRawText());
                    if (!WorldSaveValidator.HasValidItemReferences(world)) return (false, null, false, PersistenceOutcome.validation_fail);
                }

                return (true, world, migrated, PersistenceOutcome.ok);
            }
            catch
            {
                return (false, null, false, PersistenceOutcome.validation_fail);
            }
        }

        static string SerializeEnvelope(WorldState world, IReadOnlyList<PackManifest> packs)
        {
            packs ??= new[] { Packs.City };
            var worldJson = WorldJson.Serialize(world);
            using var worldDoc = JsonDocument.Parse(worldJson);
            if (!WorldSaveValidator.IsWorldState(worldDoc.RootElement, packs)
                || !WorldSaveValidator.HasValidItemReferences(world))
                return null;

            using var stream = new MemoryStream();
            using (var writer = new Utf8JsonWriter(stream))
            {
                writer.WriteStartObject();
                writer.WriteNumber("schemaVersion", SchemaVersion);
                writer.WritePropertyName("world");
                worldDoc.RootElement.WriteTo(writer);
                writer.WriteEndObject();
            }

            var raw = System.Text.Encoding.UTF8.GetString(stream.ToArray());
            var bytes = ByteLength(raw);
            if (bytes > WarningBytes) Debug.LogWarning("[Drugas Life World] Save envelope exceeds 512 KiB.");
            return bytes > HardLimitBytes ? null : raw;
        }

        internal static WorldState MigrateWorld(WorldState legacy)
        {
            var characters = new Dictionary<string, Character>();
            foreach (var (id, character) in legacy.Characters)
                characters[id] = character with
                {
                    Placement = MigrateRoomPlacement(character.Placement),
                };

            var items = new Dictionary<string, WorldItem>();
            foreach (var (id, item) in legacy.Items)
                items[id] = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = MigrateRoomPlacement(item.Placement) };

            var decor = new Dictionary<string, RoomDecor>();
            foreach (var (key, room) in legacy.Decor)
                decor[key.Contains(':') ? key : Packs.DecorKey("apartment", key == "bedroom" ? "bedroom_main" : key)] = room;

            var props = new Dictionary<string, PropState>(legacy.Props);
            var upper = characters.Values.Any(character =>
                character.Placement?.Kind == "room"
                && character.Placement.Building == "apartment"
                && character.Placement.RoomId is "bedroom_main" or "bedroom_kids" or "bathroom");
            props["apartment-elevator"] = new PropState { Kind = "elevator", Mode = upper ? 1 : 0 };

            return new WorldState
            {
                Screen = legacy.Screen,
                SoundEnabled = legacy.SoundEnabled,
                Characters = characters,
                Items = items,
                Props = props,
                Decor = decor,
                Secrets = legacy.Secrets,
                Gifts = legacy.Gifts with { DayOffset = legacy.Gifts.DayOffset },
            };
        }

        static Placement MigrateRoomPlacement(Placement placement)
        {
            if (placement?.Kind != "surface"
                || placement.Building != "apartment"
                || placement.RoomId != "bedroom")
                return placement;
            return placement with { RoomId = "bedroom_main" };
        }

        static CharacterPlacement MigrateRoomPlacement(CharacterPlacement placement)
        {
            if (placement?.Kind != "room"
                || placement.Building != "apartment"
                || placement.RoomId != "bedroom")
                return placement;
            return placement with { RoomId = "bedroom_main" };
        }
    }

    public static class WorldRestore
    {
        static bool SamePlacement(Placement first, Placement second)
        {
            if (first?.Kind != second?.Kind) return false;
            if (first == null) return true;
            return first.Kind switch
            {
                "surface" => first.Building == second.Building && first.RoomId == second.RoomId
                    && first.SurfaceId == second.SurfaceId && first.X == second.X && first.Y == second.Y,
                "container" => first.ContainerId == second.ContainerId && first.X == second.X && first.Y == second.Y,
                "hand" or "worn" => first.CharacterId == second.CharacterId && first.Slot == second.Slot,
                _ => true,
            };
        }

        public static WorldState RestoreWorld(WorldState world, WorldState initialTemplate)
        {
            var items = new Dictionary<string, WorldItem>(initialTemplate.Items);
            foreach (var (id, item) in world.Items)
            {
                var moved = (item.Placement?.Kind == "surface" || item.Placement?.Kind == "container")
                    && (!initialTemplate.Items.TryGetValue(id, out var native)
                        || !SamePlacement(native.Placement, item.Placement));
                if (!initialTemplate.Items.ContainsKey(id)
                    || item.Placement?.Kind is "hand" or "worn"
                    || moved)
                    items[id] = item;
            }

            var props = new Dictionary<string, PropState>(initialTemplate.Props);
            foreach (var (id, prop) in world.Props)
            {
                var isDiscoveryContainer = id == "apartment-secret-safe" && world.Secrets.GetValueOrDefault("apartment-secret-safe")
                    || id == "market-secret-compartment" && world.Secrets.GetValueOrDefault("market-secret-compartment");
                if (isDiscoveryContainer)
                    props[id] = prop;
                else if (!initialTemplate.Props.ContainsKey(id))
                    props[id] = prop;
            }

            var characters = new Dictionary<string, Character>(initialTemplate.Characters);
            foreach (var (id, avatar) in world.Characters)
                if (avatar.Custom || !initialTemplate.Characters.ContainsKey(id))
                    characters[id] = avatar;

            var decor = new Dictionary<string, RoomDecor>();
            foreach (var (key, room) in world.Decor)
                decor[key] = room with
                {
                    Furniture = new Dictionary<string, Furniture>(room.Furniture),
                };

            return Gifts.ReconcileGiftItems(new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = characters,
                Items = items,
                Props = props,
                Decor = decor,
                Secrets = new Dictionary<string, bool>(world.Secrets),
                Gifts = new GiftState
                {
                    ClaimedGiftIds = new List<string>(world.Gifts.ClaimedGiftIds),
                    LastClaimDay = world.Gifts.LastClaimDay,
                    DayOffset = world.Gifts.DayOffset,
                    Packages = world.Gifts.Packages.ToDictionary(entry => entry.Key, entry => entry.Value),
                },
            });
        }

        public static WorldState FactoryWipeWorld(WorldState world, WorldState initialTemplate) =>
            initialTemplate with { SoundEnabled = world.SoundEnabled };
    }

    static class WorldSaveValidator
    {
        static readonly string[] BuildingIds = { "apartment", "market", "salon", "post", "school", "care" };
        static readonly string[] Screens =
        {
            "title", "map", "creator", "apartment", "market", "salon", "post", "school", "care",
        };
        static readonly string[] Expressions =
        {
            "smile", "laugh", "love", "surprise", "scared", "angry", "cry", "sleep",
        };
        static readonly string[] HandSlots = { "left", "right" };
        static readonly string[] WearSlots = { "head", "face", "torso", "feet" };
        static readonly Regex LocalDayPattern = new(@"^\d{4}-\d{2}-\d{2}$", RegexOptions.CultureInvariant);

        public static bool IsWorldState(JsonElement value, IReadOnlyList<PackManifest> packs = null) =>
            value.ValueKind == JsonValueKind.Object
            && IsOneOf(value, "screen", Screens)
            && value.TryGetProperty("soundEnabled", out var sound)
            && (sound.ValueKind == JsonValueKind.True || sound.ValueKind == JsonValueKind.False)
            && IsDictionary(value, "characters", (entry, id) => IsCharacter(entry, id, packs))
            && IsDictionary(value, "items", (entry, id) => IsItem(entry, id, packs))
            && IsDictionary(value, "props", (entry, _) => IsProp(entry))
            && IsDictionary(value, "decor", (entry, key) => IsDecor(entry, key, packs))
            && IsDictionary(value, "secrets", (entry, _) => entry.ValueKind is JsonValueKind.True or JsonValueKind.False)
            && value.TryGetProperty("gifts", out var gifts) && IsGiftState(gifts);

        public static bool HasValidItemReferences(WorldState world)
        {
            var checkedAncestry = new HashSet<string>();
            foreach (var item in world.Items.Values)
            {
                var placement = item.Placement;
                if ((placement.Kind == "hand" || placement.Kind == "worn")
                    && !world.Characters.ContainsKey(placement.CharacterId))
                    return false;

                if (placement.Kind != "container" || checkedAncestry.Contains(item.Id))
                    continue;

                var ancestors = new HashSet<string>();
                var id = item.Id;
                while (world.Items.ContainsKey(id) && !checkedAncestry.Contains(id))
                {
                    if (!ancestors.Add(id))
                        return false;
                    var parent = world.Items[id].Placement;
                    if (parent.Kind != "container")
                        break;
                    id = parent.ContainerId;
                }

                foreach (var ancestor in ancestors)
                    checkedAncestry.Add(ancestor);
            }

            return true;
        }

        static bool IsDictionary(JsonElement parent, string name, Func<JsonElement, string, bool> checkEntry)
        {
            if (!parent.TryGetProperty(name, out var value) || value.ValueKind != JsonValueKind.Object)
                return false;
            foreach (var property in value.EnumerateObject())
            {
                if (!checkEntry(property.Value, property.Name))
                    return false;
            }

            return true;
        }

        static bool IsCharacter(JsonElement value, string id, IReadOnlyList<PackManifest> packs)
        {
            if (value.ValueKind != JsonValueKind.Object
                || !value.TryGetProperty("placement", out var placement))
                return false;
            if (!value.TryGetProperty("id", out var valueId) || valueId.GetString() != id)
                return false;
            if (!value.TryGetProperty("name", out var name) || name.ValueKind != JsonValueKind.String)
                return false;
            if (!value.TryGetProperty("custom", out var custom)
                || custom.ValueKind is not (JsonValueKind.True or JsonValueKind.False))
                return false;
            if (!value.TryGetProperty("appearance", out var appearance)
                || !IsStringDictionary(appearance))
                return false;
            if (!IsOneOf(value, "expression", Expressions))
                return false;
            if (value.TryGetProperty("pose", out var pose) && pose.ValueKind != JsonValueKind.String)
                return false;
            if (value.TryGetProperty("furnitureId", out var furnitureId)
                && furnitureId.ValueKind is not (JsonValueKind.String or JsonValueKind.Null))
                return false;
            return placement.TryGetProperty("kind", out var kind)
                && (kind.GetString() == "drawer"
                    || (kind.GetString() == "room" && HasRoom(placement, packs)));
        }

        static bool IsItem(JsonElement value, string id, IReadOnlyList<PackManifest> packs) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("id", out var valueId) && valueId.GetString() == id
            && value.TryGetProperty("kind", out var kind) && kind.ValueKind == JsonValueKind.String
            && value.TryGetProperty("placement", out var placement) && IsPlacement(placement, packs);

        static bool IsProp(JsonElement value)
        {
            if (value.ValueKind != JsonValueKind.Object
                || !value.TryGetProperty("kind", out var kind)
                || kind.ValueKind != JsonValueKind.String)
                return false;
            if (value.TryGetProperty("open", out var open)
                && open.ValueKind is not (JsonValueKind.True or JsonValueKind.False))
                return false;
            if (value.TryGetProperty("mode", out var mode)
                && (!mode.TryGetInt64(out _) || mode.GetRawText().Contains('.') || mode.GetRawText().Contains('e', StringComparison.OrdinalIgnoreCase)))
                return false;
            if (value.TryGetProperty("until", out var until)
                && (until.ValueKind != JsonValueKind.Number || !double.IsFinite(until.GetDouble())))
                return false;
            return true;
        }

        static bool IsDecor(JsonElement value, string key, IReadOnlyList<PackManifest> packs) =>
            Packs.TryParseDecorKey(key, out _, out _, packs)
            && value.ValueKind == JsonValueKind.Object
            && (!value.TryGetProperty("wallId", out var wall) || wall.ValueKind == JsonValueKind.String)
            && (!value.TryGetProperty("floorId", out var floor) || floor.ValueKind == JsonValueKind.String)
            && IsDictionary(value, "furniture", IsFurniture);

        static bool IsFurniture(JsonElement value, string _) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("catalogId", out var catalogId) && catalogId.ValueKind == JsonValueKind.String
            && HasCoordinates(value)
            && value.TryGetProperty("mirrored", out var mirrored)
            && mirrored.ValueKind is JsonValueKind.True or JsonValueKind.False;

        static bool IsGiftPackage(JsonElement value, string _) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("giftId", out var giftId) && giftId.ValueKind == JsonValueKind.String
            && value.TryGetProperty("tapsRemaining", out var taps)
            && taps.TryGetInt32(out var tapsRemaining)
            && tapsRemaining >= 0;

        static bool IsGiftState(JsonElement value) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("claimedGiftIds", out var claimed)
            && claimed.ValueKind == JsonValueKind.Array
            && EveryString(claimed)
            && (!value.TryGetProperty("lastClaimDay", out var day)
                || day.ValueKind == JsonValueKind.String && LocalDayPattern.IsMatch(day.GetString()))
            && value.TryGetProperty("dayOffset", out var offset)
            && offset.TryGetInt32(out var dayOffset)
            && dayOffset >= 0
            && !offset.GetRawText().Contains('.')
            && IsDictionary(value, "packages", IsGiftPackage);

        static bool IsPlacement(JsonElement value, IReadOnlyList<PackManifest> packs)
        {
            if (value.ValueKind != JsonValueKind.Object || !value.TryGetProperty("kind", out var kind))
                return false;
            switch (kind.GetString())
            {
                case "surface":
                    return HasRoom(value, packs)
                        && value.TryGetProperty("surfaceId", out var surface)
                        && surface.ValueKind == JsonValueKind.String;
                case "container":
                    return value.TryGetProperty("containerId", out var container)
                        && container.ValueKind == JsonValueKind.String
                        && HasCoordinates(value);
                case "hand":
                    return value.TryGetProperty("characterId", out var handCharacter)
                        && handCharacter.ValueKind == JsonValueKind.String
                        && IsOneOf(value, "slot", HandSlots);
                case "worn":
                    return value.TryGetProperty("characterId", out var wornCharacter)
                        && wornCharacter.ValueKind == JsonValueKind.String
                        && IsOneOf(value, "slot", WearSlots);
                case "removed":
                    return true;
                default:
                    return false;
            }
        }

        static bool HasRoom(JsonElement value, IReadOnlyList<PackManifest> packs) =>
            value.TryGetProperty("building", out var building)
            && building.ValueKind == JsonValueKind.String
            && BuildingIds.Contains(building.GetString())
            && value.TryGetProperty("roomId", out var roomId) && roomId.ValueKind == JsonValueKind.String
            && Packs.IsKnownRoom(building.GetString(), roomId.GetString(), packs)
            && HasCoordinates(value);

        static bool HasCoordinates(JsonElement value) =>
            value.TryGetProperty("x", out var x) && IsFiniteNumber(x)
            && value.TryGetProperty("y", out var y) && IsFiniteNumber(y);

        static bool IsFiniteNumber(JsonElement value) =>
            value.ValueKind == JsonValueKind.Number && double.IsFinite(value.GetDouble());

        static bool IsStringDictionary(JsonElement value)
        {
            if (value.ValueKind != JsonValueKind.Object)
                return false;
            foreach (var property in value.EnumerateObject())
            {
                if (property.Value.ValueKind != JsonValueKind.String)
                    return false;
            }

            return true;
        }

        static bool EveryString(JsonElement array)
        {
            foreach (var entry in array.EnumerateArray())
            {
                if (entry.ValueKind != JsonValueKind.String)
                    return false;
            }

            return true;
        }

        static bool IsOneOf(JsonElement parent, string name, string[] options)
        {
            if (!parent.TryGetProperty(name, out var value) || value.ValueKind != JsonValueKind.String)
                return false;
            var text = value.GetString();
            foreach (var option in options)
            {
                if (option == text)
                    return true;
            }

            return false;
        }
    }
}
