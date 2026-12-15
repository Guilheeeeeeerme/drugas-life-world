using System;
using System.Collections.Generic;

namespace Drugas.Domain
{
    public sealed class WorldStore
    {
        WorldState _current;
        readonly HashSet<Action<WorldState>> _listeners = new();

        public WorldStore(WorldState initial) => _current = initial;

        public WorldState Read() => _current;

        public void Update(Func<WorldState, WorldState> change)
        {
            var next = change(_current);
            if (ReferenceEquals(next, _current)) return;
            _current = next;
            foreach (var listener in _listeners)
                listener(next);
        }

        public Action Subscribe(Action<WorldState> listener)
        {
            _listeners.Add(listener);
            return () => _listeners.Remove(listener);
        }
    }
}