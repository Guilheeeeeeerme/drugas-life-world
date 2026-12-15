using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Text.RegularExpressions;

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

    public static class Persistence
    {
        public const string WorldSaveKey = "drugas-life-world:save";
        public const string BackupKey = "drugas-life-world:backup";
        public const int SchemaVersion = 1;

        public static WorldState LoadWorld(string dataDirectory, Func<WorldState> createInitial) =>
            LoadWorld(new FileWorldSaveStorage(dataDirectory), createInitial);

        public static bool SaveWorld(string dataDirectory, WorldState world) =>
            SaveWorld(new FileWorldSaveStorage(dataDirectory), world);

        public static WorldState LoadWorld(IWorldSaveStorage storage, Func<WorldState> createInitial) =>
            ReadSave(storage, WorldSaveKey)
            ?? ReadSave(storage, BackupKey)
            ?? createInitial();

        public static bool SaveWorld(IWorldSaveStorage storage, WorldState world)
        {
            try
            {
                var serialized = SerializeEnvelope(world);
                if (TryDecode(serialized) == null)
                    return false;

                var current = storage.GetItem(WorldSaveKey);
                if (current != null && TryDecode(current) != null)
                    storage.SetItem(BackupKey, current);
                else if (ReadSave(storage, BackupKey) == null)
                    storage.SetItem(BackupKey, serialized);

                storage.SetItem(WorldSaveKey, serialized);
                return true;
            }
            catch
            {
                return false;
            }
        }

        static WorldState ReadSave(IWorldSaveStorage storage, string key)
        {
            try
            {
                return TryDecode(storage.GetItem(key));
            }
            catch
            {
                return null;
            }
        }

        static WorldState TryDecode(string raw)
        {
            if (raw == null)
                return null;
            try
            {
                using var doc = JsonDocument.Parse(raw);
                var root = doc.RootElement;
                if (root.ValueKind != JsonValueKind.Object
                    || !root.TryGetProperty("schemaVersion", out var version)
                    || version.GetInt32() != SchemaVersion
                    || !root.TryGetProperty("world", out var world)
                    || !WorldSaveValidator.IsWorldState(world))
                    return null;

                var parsed = WorldJson.Parse(world.GetRawText());
                return WorldSaveValidator.HasValidItemReferences(parsed) ? parsed : null;
            }
            catch
            {
                return null;
            }
        }

        static string SerializeEnvelope(WorldState world)
        {
            using var stream = new MemoryStream();
            using (var writer = new Utf8JsonWriter(stream))
            {
                writer.WriteStartObject();
                writer.WriteNumber("schemaVersion", SchemaVersion);
                writer.WritePropertyName("world");
                using var worldDoc = JsonDocument.Parse(WorldJson.Serialize(world));
                worldDoc.RootElement.WriteTo(writer);
                writer.WriteEndObject();
            }

            return System.Text.Encoding.UTF8.GetString(stream.ToArray());
        }
    }

    public static class WorldRestore
    {
        public static WorldState RestoreWorld(WorldState world, WorldState initialTemplate)
        {
            var characters = new Dictionary<string, Character>(initialTemplate.Characters);
            foreach (var avatar in world.Characters.Values)
            {
                if (!avatar.Custom)
                    continue;
                characters[avatar.Id] = new Character
                {
                    Id = avatar.Id,
                    Name = avatar.Name,
                    Custom = true,
                    Appearance = new Dictionary<string, string>(avatar.Appearance),
                    Placement = CharacterPlacement.Drawer(),
                    Expression = "smile",
                };
            }

            var gifts = world.Gifts;
            var giftPackages = new Dictionary<string, GiftPackage>();
            foreach (var (id, package) in gifts.Packages)
            {
                giftPackages[id] = new GiftPackage
                {
                    GiftId = package.GiftId,
                    TapsRemaining = package.TapsRemaining,
                };
            }

            return new WorldState
            {
                Screen = world.Screen,
                SoundEnabled = world.SoundEnabled,
                Characters = characters,
                Items = initialTemplate.Items,
                Props = initialTemplate.Props,
                Decor = initialTemplate.Decor,
                Secrets = new Dictionary<string, bool>(),
                Gifts = new GiftState
                {
                    ClaimedGiftIds = new List<string>(gifts.ClaimedGiftIds),
                    LastClaimDay = gifts.LastClaimDay,
                    Packages = giftPackages,
                },
            };
        }
    }

    static class WorldSaveValidator
    {
        static readonly string[] BuildingIds = { "apartment", "market", "salon", "post" };
        static readonly string[] Screens = { "title", "map", "creator", "apartment", "market", "salon", "post" };
        static readonly string[] Expressions =
        {
            "smile", "laugh", "love", "surprise", "scared", "angry", "cry", "sleep",
        };
        static readonly string[] HandSlots = { "left", "right" };
        static readonly string[] WearSlots = { "head", "face", "torso", "feet" };
        static readonly Regex LocalDayPattern = new(@"^\d{4}-\d{2}-\d{2}$", RegexOptions.CultureInvariant);

        public static bool IsWorldState(JsonElement value) =>
            value.ValueKind == JsonValueKind.Object
            && IsOneOf(value, "screen", Screens)
            && value.TryGetProperty("soundEnabled", out var sound)
            && (sound.ValueKind == JsonValueKind.True || sound.ValueKind == JsonValueKind.False)
            && IsDictionary(value, "characters", IsCharacter)
            && IsDictionary(value, "items", IsItem)
            && IsDictionary(value, "props", (entry, _) => IsProp(entry))
            && IsDictionary(value, "decor", (entry, _) => IsDecor(entry))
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

        static bool IsCharacter(JsonElement value, string id)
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
            return placement.TryGetProperty("kind", out var kind)
                && (kind.GetString() == "drawer"
                    || (kind.GetString() == "room" && HasRoom(placement)));
        }

        static bool IsItem(JsonElement value, string id) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("id", out var valueId) && valueId.GetString() == id
            && value.TryGetProperty("kind", out var kind) && kind.ValueKind == JsonValueKind.String
            && value.TryGetProperty("placement", out var placement) && IsPlacement(placement);

        static bool IsProp(JsonElement value) =>
            value.ValueKind == JsonValueKind.Object
            && value.TryGetProperty("kind", out var kind) && kind.ValueKind == JsonValueKind.String
            && (!value.TryGetProperty("open", out var open)
                || open.ValueKind is JsonValueKind.True or JsonValueKind.False);

        static bool IsDecor(JsonElement value) =>
            value.ValueKind == JsonValueKind.Object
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
            && IsDictionary(value, "packages", IsGiftPackage);

        static bool IsPlacement(JsonElement value)
        {
            if (value.ValueKind != JsonValueKind.Object || !value.TryGetProperty("kind", out var kind))
                return false;
            switch (kind.GetString())
            {
                case "surface":
                    return HasRoom(value)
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

        static bool HasRoom(JsonElement value) =>
            IsOneOf(value, "building", BuildingIds)
            && value.TryGetProperty("roomId", out var roomId) && roomId.ValueKind == JsonValueKind.String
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