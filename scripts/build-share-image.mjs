// Builds public/og-default.jpg, the picture link previews (and structured
// data) show for pages without their own: the home page's first hero slide,
// GIA House, from its plain copy so no watermark gets cut off, cropped to
// the 1200×630 that link previews use. sharp's "attention" crop keeps the
// house and pool rather than the empty sky.
//
// `npm run images` runs it after building the project images.

import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE = path.join(ROOT, "public/images/projects/gia-house/plain/4.jpg");
const OUTPUT = path.join(ROOT, "public/og-default.jpg");

const { width, height, size } = await sharp(SOURCE)
  .resize(1200, 630, { fit: "cover", position: "attention" })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(OUTPUT);

console.log(`${path.relative(ROOT, OUTPUT)}: ${width}×${height}, ${Math.round(size / 1024)} KB`);
