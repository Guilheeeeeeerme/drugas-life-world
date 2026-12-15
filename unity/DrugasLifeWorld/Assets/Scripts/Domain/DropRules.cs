using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public static class DropRules
    {
        public static bool Contains(Bounds bounds, Point point) =>
            point.X >= bounds.X && point.X <= bounds.X + bounds.Width
            && point.Y >= bounds.Y && point.Y <= bounds.Y + bounds.Height;

        static bool AcceptsContainer(WorldState world, string itemId, string containerId)
        {
            var seen = new HashSet<string> { itemId };
            var currentId = containerId;
            while (!seen.Contains(currentId))
            {
                seen.Add(currentId);
                if (world.Props.TryGetValue(currentId, out var prop))
                    return prop.Open != false;
                if (!world.Items.TryGetValue(currentId, out var parentItem))
                    return false;
                var parent = parentItem.Placement;
                if (parent == null || parent.Kind == "removed") return false;
                if (parent.Kind != "container") return true;
                currentId = parent.ContainerId;
            }

            return false;
        }

        public static WorldState ResolveDrop(WorldState world, string itemId, Placement target)
        {
            if (!world.Items.TryGetValue(itemId, out var item))
                return world;

            if (target.Kind == "container" && !AcceptsContainer(world, itemId, target.ContainerId))
                return world;

            if (target.Kind is "hand" or "worn")
            {
                if (!world.Characters.ContainsKey(target.CharacterId))
                    return world;
                if (world.Items.Values.Any(other =>
                        other.Id != itemId
                        && other.Placement?.Kind == target.Kind
                        && other.Placement.CharacterId == target.CharacterId
                        && other.Placement.Slot == target.Slot))
                    return world;
            }
            else if (!float.IsFinite(target.X) || !float.IsFinite(target.Y))
            {
                return world;
            }

            var items = new Dictionary<string, WorldItem>(world.Items)
            {
                [itemId] = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = target },
            };
            return world.WithItems(items);
        }

        public static Placement TargetBelowPointer(
            WorldState world,
            string itemId,
            IReadOnlyList<DropZone> zones,
            Point point)
        {
            Placement nearest = null;
            var distance = float.PositiveInfinity;

            foreach (var zone in zones)
            {
                if (point.X < zone.X || point.X > zone.X + zone.Width) continue;
                if (point.Y > zone.Y + zone.Height) continue;
                var dy = Math.Max(0, zone.Y - point.Y);
                if (dy > distance) continue;
                var localX = point.X - zone.X;
                var localY = Math.Max(0, point.Y - zone.Y);
                if (zone.Kind == "container")
                {
                    if (dy != 0 || !AcceptsContainer(world, itemId, zone.ContainerId)) continue;
                    nearest = Placement.Container(zone.ContainerId, localX, localY);
                }
                else
                {
                    nearest = Placement.Surface(zone.Building, zone.RoomId, zone.SurfaceId, localX, localY);
                }

                distance = dy;
            }

            return nearest;
        }
    }
}