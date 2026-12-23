// Hands the picture's timeline to the soundtrack.
import './timeline.js';
import { writeFileSync } from 'node:fs';
const { ev, B, CUTS } = globalThis.TL;
writeFileSync(new URL('./audio/events.json', import.meta.url), JSON.stringify({ B, cuts: CUTS, ev }));
