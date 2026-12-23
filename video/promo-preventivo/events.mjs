// Exports what the soundtrack needs from the picture: pen speed, 100 per second.
import './line.js';
import { writeFileSync } from 'node:fs';
const F = globalThis.FILM, HZ = 100, speed = [], pan = [];
for (let i = 0; i < F.DUR * HZ; i++) {
  const t = i / HZ, a = F.nib(t), b = F.nib(t + 1 / HZ), c = F.camera(t);
  const on = a && b && a[2] && b[2];
  speed.push(on ? Math.round(Math.min(9000, Math.hypot(b[0] - a[0], b[1] - a[1]) * HZ * c.z)) : 0);
  pan.push(on ? +Math.max(-1, Math.min(1, ((a[0] - c.x) * c.z) / 540)).toFixed(2) : 0);
}
writeFileSync(new URL('./audio/events.json', import.meta.url), JSON.stringify({ dur: F.DUR, hz: HZ, speed, pan, ui: F.UI, pull: F.PULL }));
