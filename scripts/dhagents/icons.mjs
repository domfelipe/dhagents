/**
 * Makes DHAgents' icons from its mark (packages/ui/src/brand/dhagents.ts MARK_PATH) into apps/web/brand/, a folder
 * that mirrors apps/web/public/: the build copies it over what upstream's public folder gave (apps/web/vite-brand.ts),
 * so upstream's own icons stay in the source as they are. Same names and pixel sizes as upstream's files.
 *
 *     bun scripts/dhagents/icons.mjs
 *
 * No dependency: upstream's rasterizer (ADR 0179) draws the squares, the wide pictures are written here, and the
 * emails' agents are drawn by upstream's own script with the brand's body (see the end of this file).
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { crc32, deflateSync, inflateSync } from "node:zlib";
import { ico, png, render, resize, rgb } from "../../packages/ui/scripts/app-icons/raster.mjs";
import { MARK_PATH } from "../../packages/ui/src/brand/dhagents.ts";

const OUT = join(import.meta.dirname, "../../apps/web/brand");
const INK = "#0a0b0a";
const PAPER = "#f4f1ea";
const ACID = "#c8ff3d";
const COPPER = "#ff6b35";

/** The mark's outlines: each `M … Z` of the path as a list of points (the path uses M, H, V, L and Z only). */
const OUTLINES = MARK_PATH.split("Z")
  .map((part) => part.trim())
  .filter(Boolean)
  .map((part) => {
    const points = [];
    let [x, y] = [0, 0];
    for (const [, command, numbers] of part.matchAll(/([MHVL])([^MHVL]*)/g)) {
      const n = numbers
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (command === "H") x = n[0];
      else if (command === "V") y = n[0];
      else [x, y] = n;
      points.push([x, y]);
    }
    return points;
  });

/** Whether (x, y), in the mark's 32×32 box, is inside it: the nonzero rule, as the browser fills the path. */
function inMark(x, y) {
  let winding = 0;
  for (const points of OUTLINES)
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if (y1 <= y === y2 <= y) continue; // the edge does not cross this height
      if (x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)) winding += y2 > y1 ? 1 : -1;
    }
  return winding !== 0;
}

/**
 * A square icon of `size` pixels: the mark in `color`, `share` of the side wide, on `ground` (none: see-through) with
 * corners of `corner` of the side. Drawn four times as large and averaged down, so thin strokes stay even.
 */
function square(size, { color, ground, share = 0.62, corner = 0 }) {
  const N = size * 4;
  const scale = (N * share) / 32;
  const at = (N - N * share) / 2;
  const r = N * corner;
  const inGround = (x, y) => {
    const dx = Math.max(r - x, x - (N - r), 0);
    const dy = Math.max(r - y, y - (N - r), 0);
    return dx * dx + dy * dy <= r * r;
  };
  const layers = [];
  if (ground) layers.push({ mask: inGround, color: () => ground });
  layers.push({ mask: (x, y) => inMark((x - at) / scale, (y - at) / scale), color: () => color });
  return resize(render(N, layers), size);
}

/** A PNG of `width`×`height` with `ground` (none: see-through) and square images placed on it: `[{ img, x, y }]`. */
function widePng(width, height, ground, placed) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  const [gr, gg, gb] = ground ? rgb(ground) : [0, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let [r, g, b, a] = [gr, gg, gb, ground ? 1 : 0];
      for (const { img, x: ox, y: oy } of placed) {
        const [ix, iy] = [x - ox, y - oy];
        if (ix < 0 || iy < 0 || ix >= img.N || iy >= img.N) continue;
        const at = (iy * img.N + ix) * 4;
        const top = img.px[at + 3];
        // The images are premultiplied: over the ground, then back to plain colour.
        [r, g, b, a] = [
          img.px[at] + r * a * (1 - top),
          img.px[at + 1] + g * a * (1 - top),
          img.px[at + 2] + b * a * (1 - top),
          top + a * (1 - top),
        ];
        if (a > 0) [r, g, b] = [r / a, g / a, b / a];
      }
      const to = y * (width * 4 + 1) + 1 + x * 4;
      raw[to] = Math.round(r);
      raw[to + 1] = Math.round(g);
      raw[to + 2] = Math.round(b);
      raw[to + 3] = Math.round(a * 255);
    }
  return encode(width, height, raw);
}

/** A PNG from its rows, each a filter byte (0: none) then RGBA. */
function encode(width, height, raw) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function write(name, bytes) {
  const file = join(OUT, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
}
const icoOf = (look) => ico([16, 32, 48].map((size) => ({ size, png: png(square(size, look)) })));

// The app's own icon: the mark in acid green on the brand's ink, as on DomHubs' dark page.
const tile = { color: ACID, ground: INK, corner: 0.08 };
write("favicon.ico", icoOf({ ...tile, share: 0.72 }));
write(
  "favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>DHAgents</title><rect width="32" height="32" rx="2.5" fill="${INK}"/><path transform="translate(4.5 4.5) scale(0.72)" d="${MARK_PATH}" fill="${ACID}"/></svg>\n`,
);
write("apple-touch-icon.png", png(square(180, { color: ACID, ground: INK }), { opaque: true }));
write("icon-192.png", png(square(192, tile)));
write("icon-512.png", png(square(512, tile)));
// Maskable: the launcher crops to its own shape, so the ground fills the square and the mark keeps to the middle.
write("icon-maskable-512.png", png(square(512, { color: ACID, ground: INK, share: 0.46 }), { opaque: true }));
// The notification badge: Android reads only its shape and colours it itself.
write("push-badge.png", png(square(96, { color: "#ffffff", share: 0.8 })));

// The icons a person can pick in Settings (upstream's ids, ADR 0179), in the palette's other pairs.
const PICKS = {
  sky: { color: ACID, ground: INK },
  night: { color: PAPER, ground: INK },
  moon: { color: INK, ground: PAPER },
  peekSky: { color: INK, ground: ACID },
  peekNight: { color: COPPER, ground: INK },
};
for (const [id, look] of Object.entries(PICKS)) {
  write(`app-icons/${id}.png`, png(square(160, { ...look, corner: 0.08 })));
  write(`app-icons/${id}.ico`, icoOf({ ...look, corner: 0.08, share: 0.72 }));
}
// What a workspace's agent stands on when it is the app icon: the brand's ink, plain.
write("app-icons/night-sky.png", png(render(512, [{ mask: () => true, color: () => INK }]), { opaque: true }));

// Emails (twice their drawn size). The header's logo is the mark alone, at the left of upstream's 346×72 picture:
// ponytail: no wordmark in the picture (it needs a type rasterizer); the email's sender and subject carry the name.
const mark72 = (color) => square(72, { color, share: 0.86 });
write("email/logo-ink.png", widePng(346, 72, null, [{ img: mark72(INK), x: 0, y: 0 }]));
write(
  "email/logo-ink-tile.png",
  widePng(346, 72, null, [{ img: square(72, { color: ACID, ground: INK, corner: 0.08, share: 0.66 }), x: 0, y: 0 }]),
);
write("email/logo-bone.png", widePng(346, 72, null, [{ img: mark72(PAPER), x: 0, y: 0 }]));
write("email/mark.png", png(square(104, tile)));

write("email/avatar.png", png(square(176, tile)));
// The band under an email's headline (upstream's is its sky): the brand's green, its mark in the middle.
for (const [name, width, height] of [
  ["sky-band.png", 1104, 54],
  ["sky.png", 1040, 56],
])
  write(
    `email/${name}`,
    widePng(width, height, ACID, [{ img: square(height, { color: INK, share: 0.6 }), x: (width - height) / 2, y: 0 }]),
  );

// The emails' agents. Upstream's script draws them into public/email with the app's own engine: it runs here with the
// brand's body, what it changed moves to brand/email, and public/email goes back to what it was. A colour's face
// (agent-<colour>.png, which no script of upstream's draws) is that colour drawn whole, cut to the face's 64×64 box.
const EMAIL = join(import.meta.dirname, "../../apps/web/public/email");
const before = new Map(readdirSync(EMAIL).map((name) => [name, readFileSync(join(EMAIL, name))]));
const { WHOLE, WHOLE_LOOKS } = await import("../../packages/engine/src/email/layout.ts");
for (const name of before.keys()) {
  const color = name.match(/^agent-([a-z]+)\.png$/)?.[1];
  if (color) WHOLE_LOOKS.push({ color, eyes: "round", accessory: "none" });
}
await import("../../packages/ui/src/brand/shape.ts");
await import("../../packages/engine/scripts/email-art.ts");
for (const name of readdirSync(EMAIL)) {
  const bytes = readFileSync(join(EMAIL, name));
  const was = before.get(name);
  if (was?.equals(bytes)) continue;
  if (was) {
    write(`email/${name}`, bytes);
    writeFileSync(join(EMAIL, name), was);
    continue;
  }
  // As upstream's script writes a PNG: 8-bit RGBA, rows unfiltered, one IDAT after the header.
  const [width, raw] = [bytes.readUInt32BE(16), inflateSync(bytes.subarray(41, 41 + bytes.readUInt32BE(33)))];
  const [x, y, side] = [0, (WHOLE.y - WHOLE.x) * 2, 64];
  const face = Buffer.alloc((side * 4 + 1) * side);
  for (let row = 0; row < side; row++) {
    const from = (y + row) * (width * 4 + 1) + 1 + x * 4;
    raw.copy(face, row * (side * 4 + 1) + 1, from, from + side * 4);
  }
  write(`email/${name.replace("-round-none", "")}`, encode(side, side, face));
  rmSync(join(EMAIL, name));
}

console.log("icons written to apps/web/brand");
