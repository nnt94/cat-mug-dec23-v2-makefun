// 90% Chance of Cat
// Entry for make.fun "The Cat Clearly Did Not Knock Over That Mug" (v2).
// Writes the picture held in this repository to /output/entry.png.
// Deterministic: the same bytes on every run, and no network access.
//
// Draft line behind the picture: "Forecast from the mug: 90% chance of
// cat, with scattered paw prints and a high of one knocked-over spoon."
//
// Field scan at build time (08:47 VN, 24 Dec 2026): 2,145 entries in the
// field, 2,000 readable titles scanned. The crowded clusters were
// "clearly" (612 titles), "innocent" (300), halo (110), pawprint (51),
// alibi (23), exhibit (14) and gravity (30). Weather, forecast, rain,
// storm, barometer, umbrella and raincoat appeared in zero titles, and
// spoon in only three. The v1 entry ("The Coffee Achieved Stillness",
// ranked 839/1,479 in round 2) used a meditating Siamese in a kimono
// with an enso-shaped spill, so this v2 changes the mechanism entirely
// instead of rewording the plea: the spill is treated as weather. An
// orange tabby in a tiny yellow raincoat sits bolt upright beside a
// brass barometer, huge innocent eyes fixed on the viewer, while a
// toppled teal mug pours a glossy coffee front across the table,
// paw prints scattered through it like a passing shower and one
// teaspoon knocked flat at the edge. Revision pass after inspecting
// the generated picture and playtesting: the raincoat hood sits down
// behind the ears with two buttons done up, the barometer dial is
// blank apart from its needle (no numerals to read as text), three
// large paw prints stride through the spill toward the viewer, the
// coffee front drips off the near table edge, and the spoon lies
// bowl-up at lower right — the forecast's "high of one knocked-over
// spoon" made literal. A first render gave the mug two handles; it
// was edited back to one so the toppled mug reads instantly. The cat
// dressed for rain it claims never fell is the denial, readable at
// thumbnail size, with no text, letters or numbers anywhere in the
// frame. Playtest: `node main.ts` wrote /output/entry.png
// byte-identical to entry.jpg (334,056 bytes, 1024x1024 JPEG). The
// gate is a
// whole PNG or JPEG, at most 1 MiB and 1024x1024; entry.jpg is a
// 1024x1024 JPEG well under that limit, copied byte for byte.

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = join(here, "entry.jpg");
const destination = "/output/entry.png";

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(picture, destination);
console.log("wrote", destination, "— 90% chance of cat");
