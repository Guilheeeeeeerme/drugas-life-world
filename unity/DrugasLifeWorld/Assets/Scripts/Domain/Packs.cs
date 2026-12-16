using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using UnityEngine;

namespace Drugas.Domain
{
    public sealed class PackNavigation
    {
        public string Kind { get; set; }
        public string ElevatorPropId { get; set; }
    }

    public sealed class PackBuilding
    {
        public string Id { get; set; }
        public string[] Rooms { get; set; }
        public PackNavigation Navigation { get; set; }
    }

    public sealed class PackManifest
    {
        public string PackId { get; set; }
        public int SchemaVersion { get; set; }
        public bool Enabled { get; set; }
        public PackBuilding[] Buildings { get; set; }
        public string[] Fixtures { get; set; }
    }

    public static class Packs
    {
        static PackManifest _city;

        public static PackManifest City => _city ??= LoadCity();

        static PackManifest LoadCity()
        {
            var manifest = JsonSerializer.Deserialize<PackManifest>(
                Resources.Load<TextAsset>("Packs/city").text,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            return manifest;
        }

        public static bool IsKnownRoom(string buildingId, string roomId, IReadOnlyList<PackManifest> packs = null)
        {
            packs ??= new[] { City };
            return packs.Any(pack => pack.Buildings.Any(building => building.Id == buildingId && building.Rooms.Contains(roomId)));
        }

        public static string DecorKey(string buildingId, string roomId) => $"{buildingId}:{roomId}";

        public static bool TryParseDecorKey(
            string key,
            out string buildingId,
            out string roomId,
            IReadOnlyList<PackManifest> packs = null)
        {
            buildingId = null;
            roomId = null;
            var parts = key.Split(':');
            if (parts.Length != 2 || !IsKnownRoom(parts[0], parts[1], packs)) return false;
            buildingId = parts[0];
            roomId = parts[1];
            return true;
        }
    }
}
