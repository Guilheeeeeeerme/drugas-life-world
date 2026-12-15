using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.Json;

namespace Drugas.Domain
{
    public static class WorldJson
    {
        public static WorldState Parse(string json)
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            return new WorldState
            {
                Screen = root.GetProperty("screen").GetString(),
                SoundEnabled = root.GetProperty("soundEnabled").GetBoolean(),
                Characters = ParseCharacters(root.GetProperty("characters")),
                Items = ParseItems(root.GetProperty("items")),
                Props = ParseProps(root.GetProperty("props")),
                Decor = ParseDecor(root.GetProperty("decor")),
                Secrets = ParseSecrets(root.GetProperty("secrets")),
                Gifts = ParseGifts(root.GetProperty("gifts")),
            };
        }

        public static string Serialize(WorldState world)
        {
            using var stream = new MemoryStream();
            using (var writer = new Utf8JsonWriter(stream, new JsonWriterOptions { Indented = true }))
            {
                writer.WriteStartObject();
                writer.WriteString("screen", world.Screen);
                writer.WriteBoolean("soundEnabled", world.SoundEnabled);
                WriteCharacters(writer, world.Characters);
                WriteItems(writer, world.Items);
                WriteProps(writer, world.Props);
                WriteDecor(writer, world.Decor);
                WriteSecrets(writer, world.Secrets);
                WriteGifts(writer, world.Gifts);
                writer.WriteEndObject();
            }

            var text = System.Text.Encoding.UTF8.GetString(stream.ToArray());
            return text.EndsWith("\n", StringComparison.Ordinal) ? text : text + "\n";
        }

        static Dictionary<string, Character> ParseCharacters(JsonElement element)
        {
            var map = new Dictionary<string, Character>();
            foreach (var property in element.EnumerateObject())
            {
                var c = property.Value;
                var placement = ParseCharacterPlacement(c.GetProperty("placement"));
                map[property.Name] = new Character
                {
                    Id = c.GetProperty("id").GetString(),
                    Name = c.GetProperty("name").GetString(),
                    Custom = c.GetProperty("custom").GetBoolean(),
                    Appearance = ParseStringMap(c.GetProperty("appearance")),
                    Placement = placement,
                    Expression = c.GetProperty("expression").GetString(),
                    Pose = c.TryGetProperty("pose", out var pose) ? pose.GetString() : null,
                    HasFurnitureId = c.TryGetProperty("furnitureId", out var furnitureId),
                    FurnitureId = c.TryGetProperty("furnitureId", out var support) && support.ValueKind != JsonValueKind.Null
                        ? support.GetString()
                        : null,
                };
            }

            return map;
        }

        static CharacterPlacement ParseCharacterPlacement(JsonElement element)
        {
            var kind = element.GetProperty("kind").GetString();
            if (kind == "drawer") return CharacterPlacement.Drawer();
            return CharacterPlacement.Room(
                element.GetProperty("building").GetString(),
                element.GetProperty("roomId").GetString(),
                (float)element.GetProperty("x").GetDouble(),
                (float)element.GetProperty("y").GetDouble());
        }

        static Dictionary<string, WorldItem> ParseItems(JsonElement element)
        {
            var map = new Dictionary<string, WorldItem>();
            foreach (var property in element.EnumerateObject())
            {
                var item = property.Value;
                map[property.Name] = new WorldItem
                {
                    Id = item.GetProperty("id").GetString(),
                    Kind = item.GetProperty("kind").GetString(),
                    Placement = ParsePlacement(item.GetProperty("placement")),
                };
            }

            return map;
        }

        static Placement ParsePlacement(JsonElement element)
        {
            var kind = element.GetProperty("kind").GetString();
            return kind switch
            {
                "surface" => Placement.Surface(
                    element.GetProperty("building").GetString(),
                    element.GetProperty("roomId").GetString(),
                    element.GetProperty("surfaceId").GetString(),
                    (float)element.GetProperty("x").GetDouble(),
                    element.TryGetProperty("y", out var y) ? (float)y.GetDouble() : 0f),
                "container" => Placement.Container(
                    element.GetProperty("containerId").GetString(),
                    (float)element.GetProperty("x").GetDouble(),
                    (float)element.GetProperty("y").GetDouble()),
                "hand" => Placement.Hand(
                    element.GetProperty("characterId").GetString(),
                    element.GetProperty("slot").GetString()),
                "worn" => Placement.Worn(
                    element.GetProperty("characterId").GetString(),
                    element.GetProperty("slot").GetString()),
                "removed" => Placement.Removed(),
                _ => throw new JsonException($"Unknown placement kind: {kind}"),
            };
        }

        static Dictionary<string, PropState> ParseProps(JsonElement element)
        {
            var map = new Dictionary<string, PropState>();
            foreach (var property in element.EnumerateObject())
            {
                var prop = property.Value;
                map[property.Name] = new PropState
                {
                    Kind = prop.GetProperty("kind").GetString(),
                    Open = prop.TryGetProperty("open", out var open) ? open.GetBoolean() : null,
                    Mode = prop.TryGetProperty("mode", out var mode) ? mode.GetInt64() : null,
                    Until = prop.TryGetProperty("until", out var until) ? until.GetDouble() : null,
                };
            }

            return map;
        }

        static Dictionary<string, RoomDecor> ParseDecor(JsonElement element)
        {
            var map = new Dictionary<string, RoomDecor>();
            foreach (var property in element.EnumerateObject())
            {
                var decor = property.Value;
                map[property.Name] = new RoomDecor
                {
                    WallId = decor.TryGetProperty("wallId", out var wall) ? wall.GetString() : null,
                    FloorId = decor.TryGetProperty("floorId", out var floor) ? floor.GetString() : null,
                    Furniture = decor.TryGetProperty("furniture", out var furniture)
                        ? ParseFurnitureMap(furniture)
                        : new Dictionary<string, Furniture>(),
                };
            }

            return map;
        }

        static Dictionary<string, Furniture> ParseFurnitureMap(JsonElement element)
        {
            var map = new Dictionary<string, Furniture>();
            foreach (var property in element.EnumerateObject())
            {
                var f = property.Value;
                map[property.Name] = new Furniture
                {
                    CatalogId = f.GetProperty("catalogId").GetString(),
                    X = (float)f.GetProperty("x").GetDouble(),
                    Y = (float)f.GetProperty("y").GetDouble(),
                    Mirrored = f.GetProperty("mirrored").GetBoolean(),
                };
            }

            return map;
        }

        static Dictionary<string, bool> ParseSecrets(JsonElement element)
        {
            var map = new Dictionary<string, bool>();
            foreach (var property in element.EnumerateObject())
                map[property.Name] = property.Value.GetBoolean();
            return map;
        }

        static GiftState ParseGifts(JsonElement element)
        {
            return new GiftState
            {
                ClaimedGiftIds = element.GetProperty("claimedGiftIds").EnumerateArray()
                    .Select(x => x.GetString()).ToList(),
                LastClaimDay = element.TryGetProperty("lastClaimDay", out var day) ? day.GetString() : null,
                DayOffset = element.TryGetProperty("dayOffset", out var offset) ? offset.GetInt32() : 0,
                Packages = element.TryGetProperty("packages", out var packages)
                    ? ParseGiftPackages(packages)
                    : new Dictionary<string, GiftPackage>(),
            };
        }

        static Dictionary<string, GiftPackage> ParseGiftPackages(JsonElement element)
        {
            var map = new Dictionary<string, GiftPackage>();
            foreach (var property in element.EnumerateObject())
            {
                var package = property.Value;
                map[property.Name] = new GiftPackage
                {
                    GiftId = package.GetProperty("giftId").GetString(),
                    TapsRemaining = package.GetProperty("tapsRemaining").GetInt32(),
                };
            }

            return map;
        }

        static Dictionary<string, string> ParseStringMap(JsonElement element)
        {
            var map = new Dictionary<string, string>();
            foreach (var property in element.EnumerateObject())
                map[property.Name] = property.Value.GetString();
            return map;
        }

        static void WriteCharacters(Utf8JsonWriter writer, Dictionary<string, Character> characters)
        {
            writer.WritePropertyName("characters");
            writer.WriteStartObject();
            foreach (var (id, character) in OrderKeys(characters))
            {
                writer.WritePropertyName(id);
                writer.WriteStartObject();
                writer.WriteString("id", character.Id);
                writer.WriteString("name", character.Name);
                WriteStringMap(writer, "appearance", character.Appearance);
                writer.WriteBoolean("custom", character.Custom);
                WriteCharacterPlacement(writer, "placement", character.Placement);
                writer.WriteString("expression", character.Expression);
                if (!string.IsNullOrEmpty(character.Pose))
                    writer.WriteString("pose", character.Pose);
                if (character.HasFurnitureId)
                {
                    if (character.FurnitureId == null) writer.WriteNull("furnitureId");
                    else writer.WriteString("furnitureId", character.FurnitureId);
                }
                writer.WriteEndObject();
            }

            writer.WriteEndObject();
        }

        static void WriteCharacterPlacement(Utf8JsonWriter writer, string name, CharacterPlacement placement)
        {
            writer.WritePropertyName(name);
            writer.WriteStartObject();
            writer.WriteString("kind", placement.Kind);
            if (placement.Kind == "room")
            {
                writer.WriteString("building", placement.Building);
                writer.WriteString("roomId", placement.RoomId);
                WriteNumber(writer, "x", placement.X);
                WriteNumber(writer, "y", placement.Y);
            }

            writer.WriteEndObject();
        }

        static void WriteItems(Utf8JsonWriter writer, Dictionary<string, WorldItem> items)
        {
            writer.WritePropertyName("items");
            writer.WriteStartObject();
            foreach (var (id, item) in OrderKeys(items))
            {
                writer.WritePropertyName(id);
                writer.WriteStartObject();
                writer.WriteString("id", item.Id);
                writer.WriteString("kind", item.Kind);
                WritePlacement(writer, "placement", item.Placement);
                writer.WriteEndObject();
            }

            writer.WriteEndObject();
        }

        static void WritePlacement(Utf8JsonWriter writer, string name, Placement placement)
        {
            writer.WritePropertyName(name);
            writer.WriteStartObject();
            writer.WriteString("kind", placement.Kind);
            switch (placement.Kind)
            {
                case "surface":
                    writer.WriteString("building", placement.Building);
                    writer.WriteString("roomId", placement.RoomId);
                    writer.WriteString("surfaceId", placement.SurfaceId);
                    WriteNumber(writer, "x", placement.X);
                    WriteNumber(writer, "y", placement.Y);
                    break;
                case "container":
                    writer.WriteString("containerId", placement.ContainerId);
                    WriteNumber(writer, "x", placement.X);
                    WriteNumber(writer, "y", placement.Y);
                    break;
                case "hand":
                case "worn":
                    writer.WriteString("characterId", placement.CharacterId);
                    writer.WriteString("slot", placement.Slot);
                    break;
            }

            writer.WriteEndObject();
        }

        static void WriteProps(Utf8JsonWriter writer, Dictionary<string, PropState> props)
        {
            writer.WritePropertyName("props");
            writer.WriteStartObject();
            foreach (var (id, prop) in OrderKeys(props))
            {
                writer.WritePropertyName(id);
                writer.WriteStartObject();
                writer.WriteString("kind", prop.Kind);
                if (prop.Open.HasValue)
                    writer.WriteBoolean("open", prop.Open.Value);
                if (prop.Mode.HasValue)
                    writer.WriteNumber("mode", prop.Mode.Value);
                if (prop.Until.HasValue)
                    writer.WriteNumber("until", prop.Until.Value);
                writer.WriteEndObject();
            }

            writer.WriteEndObject();
        }

        static void WriteDecor(Utf8JsonWriter writer, Dictionary<string, RoomDecor> decor)
        {
            writer.WritePropertyName("decor");
            writer.WriteStartObject();
            foreach (var (id, room) in OrderKeys(decor))
            {
                writer.WritePropertyName(id);
                writer.WriteStartObject();
                if (!string.IsNullOrEmpty(room.WallId))
                    writer.WriteString("wallId", room.WallId);
                if (!string.IsNullOrEmpty(room.FloorId))
                    writer.WriteString("floorId", room.FloorId);
                if (room.Furniture.Count > 0)
                {
                    writer.WritePropertyName("furniture");
                    writer.WriteStartObject();
                    foreach (var (furnitureId, furniture) in OrderKeys(room.Furniture))
                    {
                        writer.WritePropertyName(furnitureId);
                        writer.WriteStartObject();
                        writer.WriteString("catalogId", furniture.CatalogId);
                        WriteNumber(writer, "x", furniture.X);
                        WriteNumber(writer, "y", furniture.Y);
                        writer.WriteBoolean("mirrored", furniture.Mirrored);
                        writer.WriteEndObject();
                    }

                    writer.WriteEndObject();
                }

                writer.WriteEndObject();
            }

            writer.WriteEndObject();
        }

        static void WriteSecrets(Utf8JsonWriter writer, Dictionary<string, bool> secrets)
        {
            writer.WritePropertyName("secrets");
            writer.WriteStartObject();
            foreach (var (key, value) in OrderKeys(secrets))
            {
                writer.WritePropertyName(key);
                writer.WriteBooleanValue(value);
            }

            writer.WriteEndObject();
        }

        static void WriteGifts(Utf8JsonWriter writer, GiftState gifts)
        {
            writer.WritePropertyName("gifts");
            writer.WriteStartObject();
            writer.WritePropertyName("claimedGiftIds");
            writer.WriteStartArray();
            foreach (var giftId in gifts.ClaimedGiftIds)
                writer.WriteStringValue(giftId);
            writer.WriteEndArray();
            if (!string.IsNullOrEmpty(gifts.LastClaimDay))
                writer.WriteString("lastClaimDay", gifts.LastClaimDay);
            writer.WriteNumber("dayOffset", gifts.DayOffset);
            writer.WritePropertyName("packages");
            writer.WriteStartObject();
            foreach (var (id, package) in OrderKeys(gifts.Packages))
            {
                writer.WritePropertyName(id);
                writer.WriteStartObject();
                writer.WriteString("giftId", package.GiftId);
                writer.WriteNumber("tapsRemaining", package.TapsRemaining);
                writer.WriteEndObject();
            }

            writer.WriteEndObject();
            writer.WriteEndObject();
        }

        static void WriteStringMap(Utf8JsonWriter writer, string name, Dictionary<string, string> map)
        {
            writer.WritePropertyName(name);
            writer.WriteStartObject();
            foreach (var (key, value) in OrderKeys(map))
            {
                writer.WritePropertyName(key);
                writer.WriteStringValue(value);
            }

            writer.WriteEndObject();
        }

        static IEnumerable<KeyValuePair<string, T>> OrderKeys<T>(Dictionary<string, T> dictionary) =>
            dictionary.OrderBy(pair => pair.Key, StringComparer.Ordinal);

        static void WriteNumber(Utf8JsonWriter writer, string name, float value)
        {
            writer.WritePropertyName(name);
            if (value == MathF.Truncate(value))
                writer.WriteNumberValue((int)value);
            else
                writer.WriteNumberValue(value);
        }
    }
}