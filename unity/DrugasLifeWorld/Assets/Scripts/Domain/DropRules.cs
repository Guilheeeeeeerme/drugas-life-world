using System;
using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public sealed record DropResult(WorldState World, string RejectReason);

    public static class DropRules
    {
        public static bool Contains(Bounds bounds, Point point) =>
            point.X >= bounds.X && point.X <= bounds.X + bounds.Width
            && point.Y >= bounds.Y && point.Y <= bounds.Y + bounds.Height;

        public static string ContainerRejectReason(WorldState world, string itemId, string containerId)
        {
            var kind = world.Props.TryGetValue(containerId, out var container) ? container.Kind : null;
            var capacity = kind == "fridge" ? 8
                : kind == "school-locker" ? 3
                : kind == "foam-mixer" ? 2
                : (int?)null;
            if (capacity.HasValue && world.Items.Values.Count(item =>
                    item.Id != itemId
                    && item.Placement?.Kind == "container"
                    && item.Placement.ContainerId == containerId) >= capacity.Value)
                return "container-full";

            var seen = new HashSet<string> { itemId };
            var currentId = containerId;
            while (!seen.Contains(currentId))
            {
                seen.Add(currentId);
                if (world.Props.TryGetValue(currentId, out var prop))
                    return prop.Open == false ? "container-closed" : null;
                if (!world.Items.TryGetValue(currentId, out var parentItem))
                    return "incompatible-target";
                var parent = parentItem.Placement;
                if (parent == null || parent.Kind == "removed") return "incompatible-target";
                if (parent.Kind != "container") return null;
                currentId = parent.ContainerId;
            }

            return "container-cycle";
        }

        static bool AcceptsContainer(WorldState world, string itemId, string containerId) =>
            ContainerRejectReason(world, itemId, containerId) == null;

        public static DropResult ResolveDropWithDiagnostics(WorldState world, string itemId, Placement target)
        {
            if (!world.Items.TryGetValue(itemId, out var item))
                return new DropResult(world, "invalid-item");

            if (target.Kind == "container")
            {
                var reason = ContainerRejectReason(world, itemId, target.ContainerId);
                if (reason != null) return new DropResult(world, reason);
            }

            if (target.Kind is "hand" or "worn")
            {
                if (!world.Characters.ContainsKey(target.CharacterId))
                    return new DropResult(world, "missing-actor");
                if (world.Items.Values.Any(other =>
                        other.Id != itemId
                        && other.Placement?.Kind == target.Kind
                        && other.Placement.CharacterId == target.CharacterId
                        && other.Placement.Slot == target.Slot))
                    return new DropResult(world, "occupied-slot");
            }
            else if (!float.IsFinite(target.X) || !float.IsFinite(target.Y))
            {
                return new DropResult(world, "invalid-item");
            }

            var items = new Dictionary<string, WorldItem>(world.Items)
            {
                [itemId] = new WorldItem { Id = item.Id, Kind = item.Kind, Placement = target },
            };
            return new DropResult(world.WithItems(items), null);
        }

        public static WorldState ResolveDrop(WorldState world, string itemId, Placement target) =>
            ResolveDropWithDiagnostics(world, itemId, target).World;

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
