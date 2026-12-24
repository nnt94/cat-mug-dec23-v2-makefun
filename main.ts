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
// spoon in only three. Re-verified live at 09:37 VN, 24 Dec 2026 before
// this rewrite: the field had grown to 2,298 entries, entry fee still
// null, can_submit true and entries_made 1 (the v1 only), with the same
// crowded clearly / innocent / halo / pawprints clusters in the fresh
// 2,000-title scan. The weather mechanism therefore stays: it is still
// the uncrowded lane, and it changes the joke's mechanism instead of
// rewording the plea. The v1 entry ("The Coffee Achieved Stillness",
// ranked 839/1,479 in round 2) used a meditating Siamese in a kimono
// with an enso-shaped spill; none of that is reused here.
//
// The picture: an orange tabby in a tiny yellow raincoat (hood down
// behind the ears, buttons done up) sits bolt upright beside a brass
// barometer whose dial is blank apart from its needle, so there are no
// numerals to read as text. Huge innocent eyes fix on the viewer while
// a toppled teal mug — one handle only, after a first render with two
// handles was edited back — pours a glossy coffee front across the
// wooden table like a weather front. Three large paw prints stride
// through the spill toward the viewer, coffee drips off the near table
// edge, and one teaspoon lies bowl-up at lower right: the forecast's
// "high of one knocked-over spoon" made literal. The cat dressed for
// rain it claims never fell is the denial, readable at thumbnail size,
// with no text, letters, numbers, logo or watermark anywhere in frame.
//
// Output contract (kit RULES.txt): main.ts writes one image to
// /output/entry.png; the gate accepts a whole PNG or JPEG of at most
// 1 MiB (1,048,576 bytes) at exactly 1024x1024 pixels. entry.jpg in
// this repository is a 1024x1024 JPEG of 334,056 bytes, so this program
// validates those facts from the bytes themselves — JPEG start/end
// markers, the frame dimensions parsed from the SOF segment, and the
// size cap — then writes the bytes unchanged to /output/entry.png
// (JPEG bytes under the .png name, as the gate allows) and reads the
// result back to prove it landed byte-identical. Any mismatch throws
// instead of silently shipping an invalid entry.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB gate cap from RULES.txt
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const picturePath = join(here, "entry.jpg");
const destination = "/output/entry.png";

// Parse the frame size out of a JPEG's Start Of Frame segment instead of
// trusting the filename: walk the marker segments after the SOI marker
// until an SOF marker (0xC0-0xCF except DHT 0xC4, JPG 0xC8, DAC 0xCC)
// gives precision, height and width.
function jpegDimensions(bytes: Buffer): { width: number; height: number } {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error("entry.jpg does not start with the JPEG SOI marker");
  }
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      throw new Error(`entry.jpg: expected marker at byte ${offset}`);
    }
    let marker = bytes[offset + 1];
    while (marker === 0xff) {
      // Padding bytes before a marker are legal; skip them.
      offset += 1;
      marker = bytes[offset + 1];
    }
    if (marker === 0xd9) break; // EOI: no frame found
    if (marker === 0xda) {
      // Start Of Scan before any SOF: the compressed data begins here,
      // so the frame size can no longer be read from header segments.
      throw new Error("entry.jpg: scan data starts before any JPEG frame");
    }
    if (marker >= 0xd0 && marker <= 0xd7) {
      offset += 2; // restart markers carry no segment length
      continue;
    }
    const segmentLength = bytes.readUInt16BE(offset + 2);
    if (segmentLength < 2 || offset + 2 + segmentLength > bytes.length) {
      // A length that does not even cover its own two bytes would stall
      // the walk forever; one running past EOF means a truncated file.
      // Either way this is not the whole JPEG the gate requires.
      throw new Error(
        `entry.jpg: invalid segment length ${segmentLength} at byte ${offset}`,
      );
    }
    const isStartOfFrame =
      marker >= 0xc0 && marker <= 0xcf &&
      marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isStartOfFrame) {
      return {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + segmentLength;
  }
  throw new Error("entry.jpg: no JPEG frame (SOF) segment found");
}

const picture = readFileSync(picturePath);

if (picture.length === 0 || picture.length > MAX_BYTES) {
  throw new Error(
    `entry.jpg is ${picture.length} bytes; the gate allows 1..${MAX_BYTES}`,
  );
}
if (
  picture[picture.length - 2] !== 0xff ||
  picture[picture.length - 1] !== 0xd9
) {
  throw new Error("entry.jpg does not end with the JPEG EOI marker");
}

const { width, height } = jpegDimensions(picture);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  throw new Error(
    `entry.jpg is ${width}x${height}; the gate requires ` +
      `${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
  );
}

mkdirSync(dirname(destination), { recursive: true });
writeFileSync(destination, picture);

// Read the output back and prove byte-identity, so a truncated or
// corrupted write fails loudly here rather than at the sealed gate.
const written = readFileSync(destination);
const sourceHash = createHash("sha256").update(picture).digest("hex");
const writtenHash = createHash("sha256").update(written).digest("hex");
if (written.length !== picture.length || writtenHash !== sourceHash) {
  throw new Error(
    `output mismatch: wrote ${written.length} bytes (sha256 ${writtenHash}), ` +
      `source is ${picture.length} bytes (sha256 ${sourceHash})`,
  );
}

console.log(
  `wrote ${destination} — ${width}x${height} JPEG, ${picture.length} bytes, ` +
    `sha256 ${writtenHash.slice(0, 16)}… — 90% chance of cat`,
);
