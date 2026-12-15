import type Phaser from 'phaser';
import type { Activity } from '../../content/activities';
import type { SceneProp } from './layout';
import { CREAM, INK, container, line, oval, plant, rect, windowArt } from './layout';

type Graphics = Phaser.GameObjects.Graphics;

export function activityZones(activities: readonly Activity[]) {
  return activities.flatMap(({ id, tray }) => tray ? [container(id, tray.x, tray.y, tray.width, tray.height)] : []);
}

export function activityProps(activities: readonly Activity[]): SceneProp[] {
  return activities.map(({ id, name, bounds, handle, shape, color }) => ({
    id, name, bounds, handle, prioritizeHandle: shape === 'oven',
    draw(g, world, time) {
      const { x, y, width: w, height: h } = bounds;
      const { open, mode = 0 } = world.props[id] ?? {};
      const center = x + w / 2;
      const bottom = y + h;
      const r = (a: number, b: number, width: number, height: number, fill: number, radius = 4, edge = INK) =>
        rect(g, x + a, y + b, width, height, fill, radius, edge);
      const o = (a: number, b: number, width: number, height: number, fill: number, edge?: number) =>
        oval(g, x + a, y + b, width, height, fill, edge);
      switch (shape) {
        case 'window':
          windowArt(g, x, y, w, h, mode > 0);
          break;
        case 'hanging':
        case 'lamp': {
          const hanging = shape === 'hanging';
          if (mode) g.fillStyle(0xfff1a0, 0.42).fillCircle(center, y + 20, 38);
          line(g, INK, 3, { x: center, y: hanging ? 14 : y + 15 }, { x: center, y: hanging ? y + 10 : bottom });
          r(0, hanging ? 8 : 0, w, 20, color, 8);
          o(w / 2, hanging ? 28 : 20, 22, 6, mode ? 0xffffc7 : 0xd4a68f, INK);
          if (!hanging) r(6, h - 5, w - 12, 5, 0xc69085);
          break;
        }
        case 'picture':
          r(mode ? 9 : 0, 0, w, h, CREAM, 5);
          r(mode ? 15 : 6, 6, w - 12, h - 13, color);
          o(w / 2 + (mode ? 9 : 0), h / 2, 17, 18, 0xffdc9f);
          break;
        case 'cabinet':
          r(0, 0, w, h, color, 7);
          r(4, 4, w - 8, h - 8, open ? 0x675065 : color, 5);
          if (open) {
            for (let a = 27; a < h - 7; a += 27) r(4, a, w - 8, 4, CREAM, 1);
          } else {
            r(w / 2 - 1, 5, 2, h - 10, 0x997489, 1);
            for (const dx of [-9, 4]) r(w / 2 + dx, h / 2 - 5, 5, 15, 0xffd28f, 2);
          }
          break;
        case 'oven':
          r(0, 0, w, h, color, 6);
          r(5, 3, w - 10, h - 15, 0x715464, 5);
          if (open) {
            for (const a of [14, 30]) line(g, 0x9e7d90, 2, { x: x + 9, y: y + a }, { x: x + w - 9, y: y + a });
          } else {
            r(11, 8, w - 22, h - 28, 0x956e83, 4);
          }
          for (const a of [w / 2 - 10, w / 2 + 10]) o(a, h - 7, 9, 6, 0xffdc9f, INK);
          break;
        case 'screen': {
          r(0, 0, w, h, color, 6);
          r(4, 4, w - 8, h - 12, mode ? [0x614b66, 0x9bcfce, 0xb5ace7, 0xffcd98][mode % 4] : 0x614b66);
          const c = w / 2;
          const bob = Math.sin(time / 210) * 4;
          if (mode === 1) {
            o(c + bob * 2, h / 2 - 2, 17, 12, 0xffe6a5);
            o(c + bob * 2 - 12, h / 2 - 2, 10, 9, 0xf2a69d);
          }
          if (mode === 2) for (const offset of [-12, 0, 12]) o(c + offset, h / 2 + bob, 6, 11, 0xffffdf);
          if (mode === 3) {
            o(c, h / 2 + bob, 20, 18, 0xf296aa);
            o(c - 4, h / 2 + bob, 3, 3, INK);
            o(c + 4, h / 2 + bob, 3, 3, INK);
          }
          o(w - 8, h - 5, 5, 4, mode ? 0xffffae : 0x8e6379);
          break;
        }
        case 'faucet':
        case 'shower': {
          const shower = shape === 'shower';
          if (!shower) o(w / 2, h - 5, w - 3, 12, 0xeee0d8, INK);
          line(g, INK, 5, { x: center + 11, y: y + 25 }, { x: center + 11, y: y + 12 }, { x: center - 4, y: y + 12 });
          o(w / 2 - 5, 14, 15, 8, color, INK);
          if (mode) for (const offset of [-5, 3, 10]) {
            const drip = (time / 24 + offset) % 11;
            o(w / 2 - 5 + (shower ? offset : 0), 20 + drip * (shower ? 2.8 : 0.85), shower ? 3 : 5, 7, 0x7dc7e0);
          }
          break;
        }
        case 'curtain':
          r(0, 0, w, h, 0xb8d4e3, 7);
          line(g, INK, 3, { x, y: y + 16 }, { x: x + w, y: y + 16 });
          for (let fold = 0; fold < (open ? 3 : 8); fold++) {
            const step = open ? 7 : 12;
            o(5 + fold * step, 19, 6, 8, CREAM, INK);
            r(2 + fold * step, 23, step + 1, h - 29, fold % 2 ? 0xdcc4e5 : color, 4);
          }
          break;
        case 'toilet':
          r(3, 2, w - 6, 30, color, 7);
          r(w - 15, 8, 8, 4, 0xc9a7b5, 2);
          o(w / 2, h - 16, w, 30, color, INK);
          o(w / 2, h - 21, w - 10, 13, mode ? 0x81cde6 : 0xc4d8e1, INK);
          if (mode) o(w / 2 + Math.sin(time / 65) * 8, h - 21, 8, 4, CREAM);
          break;
        case 'pot':
          o(w / 2, h - 7, w, 14, 0x715466, INK);
          r(6, 3, w - 12, h - 9, color, 8);
          o(w / 2, 7, w - 12, 12, 0x7c697e, INK);
          r(w / 2 - 10, h - 6, 20, 5, 0xf3bb83, 2);
          break;
        case 'blender':
          r(8, 2, w - 16, h - 14, 0xc7ded9, 7);
          r(7, 0, w - 14, 7, color, 3);
          r(0, h - 15, w, 15, color, 5);
          o(w / 2, h - 8, 9, 7, CREAM, INK);
          break;
        case 'coffee':
          r(0, 1, w, h - 2, color, 8);
          r(8, 17, w - 16, h - 18, 0x6e5066, 6);
          r(w / 2 - 5, 11, 10, 11, CREAM, 3);
          for (const a of [13, 22]) o(a, 9, 6, 5, 0xffd58b);
          break;
        case 'plant':
          if (mode) o(w - 8, h - 16, 13, 13, 0xf8d881, INK);
          plant(g, center - (mode ? 8 : 0), bottom);
          break;
        case 'scanner':
          r(2, 4, w - 4, h - 8, color, 7);
          r(8, 9, w - 16, h - 19, 0x675769);
          o(w / 2, h / 2 - 1, 18, 5, mode ? 0xa8f296 : 0xf49ca2);
          if (mode) line(g, 0xb4ffac, 2, { x, y: y + 12 }, { x: x - 16, y: y + 27 });
          break;
        case 'button':
          o(w / 2, h / 2, w - 7, h - 6, mode ? CREAM : color, INK);
          o(w / 2 - 3, h / 2 - 5, 8, 4, mode ? color : CREAM);
          break;
        default:
          r(0, 2, w, h - 3, color, 8);
          for (const offset of [11, 22, 33, 44]) r(offset, 8, 5, h - 16, 0xdbe6a9, 2);
      }
    },
    animated(world) {
      return (world.props[id]?.mode ?? 0) > 0 && ['screen', 'water', 'flush'].includes(world.props[id]?.kind);
    },
  }));
}
