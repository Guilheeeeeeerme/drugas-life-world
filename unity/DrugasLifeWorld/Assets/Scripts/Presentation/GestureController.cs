using System;
using Drugas.Domain;

namespace Drugas.Presentation
{
  public sealed class GestureController
  {
    const float DragThreshold = 7f;

    readonly Action<Point> _onStart;
    readonly Action<Point, Point> _onMove;
    readonly Action<Point, bool> _onEnd;
    readonly Action _onCancel;

    Point _origin;
    bool _moved;
    bool _active;

    public GestureController(
      Action<Point> onStart,
      Action<Point, Point> onMove,
      Action<Point, bool> onEnd,
      Action onCancel)
    {
      _onStart = onStart;
      _onMove = onMove;
      _onEnd = onEnd;
      _onCancel = onCancel;
    }

    public void PointerDown(Point point)
    {
      if (_active) return;
      _active = true;
      _origin = point;
      _moved = false;
      _onStart(point);
    }

    public void PointerMove(Point point, bool insideScene)
    {
      if (!_active) return;
      if (!insideScene)
      {
        Cancel();
        return;
      }

      if (!_moved)
      {
        var dx = point.X - _origin.X;
        var dy = point.Y - _origin.Y;
        _moved = dx * dx + dy * dy >= DragThreshold * DragThreshold;
      }

      if (_moved)
        _onMove(point, _origin);
    }

    public void PointerUp(Point point, bool insideScene)
    {
      if (!_active) return;
      var dragged = _moved;
      _active = false;
      _moved = false;
      if (insideScene)
        _onEnd(point, dragged);
      else
        _onCancel();
    }

    public void Cancel()
    {
      if (!_active) return;
      _active = false;
      _moved = false;
      _onCancel();
    }
  }
}