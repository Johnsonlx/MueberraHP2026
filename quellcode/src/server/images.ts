import sharp from "sharp";
import { VARIANTS } from "@/lib/media";
const FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif"]);
/** Prüft den tatsächlichen Dateiinhalt (nicht die Endung), entfernt Metadaten wie GPS und erzeugt Bildgrößen. */
export async function processImage(input: Buffer) {
  const meta = await sharp(input, { limitInputPixels: 60_000_000 }).metadata();
  if (!meta.format || !FORMATS.has(meta.format) || !meta.width || !meta.height) throw new Error("FORMAT");
  const rotated = await sharp(input).rotate().toBuffer({ resolveWithObject: true });
  const { width, height } = rotated.info;
  const widths = [...new Set([...VARIANTS.filter((w) => w < width), Math.min(width, 2400)])].sort((a, b) => a - b);
  const files = await Promise.all(widths.map(async (w) => ({ w, body: await sharp(rotated.data).resize({ width: w }).webp({ quality: 80 }).toBuffer() })));
  const top = widths[widths.length - 1];
  return { files, widths, width: top, height: Math.round((height * top) / width), bytes: files.reduce((n, x) => n + x.body.length, 0) };
}
