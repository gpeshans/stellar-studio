// Builds src/app/favicon.ico, the icon browsers, bookmarks and link previews
// ask for at /favicon.ico. Without it, Netlify answers with its own logo.
// It's drawn like the tab icon in src/app/icon.tsx, a white "s" in the
// logo's serif on black, at 16, 32 and 48 pixels, each kept as a PNG inside
// the .ico, which every current browser reads.
//
// Run it after changing the icon's design:  node scripts/build-favicon.mjs

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createElement as h } from "react";
// "next/og" with its extension: the next package has no ESM export map.
import { ImageResponse } from "next/og.js";

const ROOT = path.resolve(import.meta.dirname, "..");
const FONT = await readFile(path.join(ROOT, "public/fonts/CormorantGaramond-Medium.ttf"));
const OUTPUT = path.join(ROOT, "src/app/favicon.ico");
const SIZES = [16, 32, 48];

/** The icon at one size, as a PNG, in icon.tsx's proportions: a 26px "s" in 32px. */
async function png(size) {
  const icon = h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#000",
      },
    },
    h(
      "span",
      {
        style: {
          fontFamily: "Cormorant Garamond",
          fontSize: (size * 26) / 32,
          color: "#fff",
          lineHeight: 1,
        },
      },
      "s"
    )
  );
  const response = new ImageResponse(icon, {
    width: size,
    height: size,
    fonts: [{ name: "Cormorant Garamond", data: FONT, style: "normal", weight: 500 }],
  });
  return Buffer.from(await response.arrayBuffer());
}

// An .ico file is a 6-byte header, a 16-byte entry per image, then the images.
const images = await Promise.all(SIZES.map(png));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // 1: icon
header.writeUInt16LE(images.length, 4);

let offset = header.length + 16 * images.length;
const entries = images.map((image, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(SIZES[i], 0); // width
  entry.writeUInt8(SIZES[i], 1); // height
  entry.writeUInt8(0, 2); // no palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(image.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += image.length;
  return entry;
});

await writeFile(OUTPUT, Buffer.concat([header, ...entries, ...images]));
console.log(`${path.relative(ROOT, OUTPUT)}: ${SIZES.join(", ")} px, ${offset} bytes`);
