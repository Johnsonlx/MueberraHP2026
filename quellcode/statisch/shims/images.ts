/** Bildgrößen entstehen im Browser. Durch das Neuzeichnen entfallen Metadaten wie der Aufnahmeort. */
import { VARIANTS } from "@/lib/media";
async function webp(c: HTMLCanvasElement): Promise<Blob> {
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.8));
  if (b?.type === "image/webp") return b;
  const { default: encode } = await import("@jsquash/webp/encode"); // Safari
  return new Blob([await encode(c.getContext("2d")!.getImageData(0, 0, c.width, c.height), { quality: 80 })], { type: "image/webp" });
}
export async function processImage(input: ArrayBuffer) {
  const bmp = await createImageBitmap(new Blob([input]), { imageOrientation: "from-image" });
  if (bmp.width * bmp.height > 60_000_000) throw new Error("FORMAT");
  const widths = [...new Set([...VARIANTS.filter((w) => w < bmp.width), Math.min(bmp.width, 2400)])].sort((a, b) => a - b);
  const files: { w: number; body: Blob }[] = [];
  for (const w of widths) { const c = document.createElement("canvas"); c.width = w; c.height = Math.round((bmp.height * w) / bmp.width); const x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, w, c.height); files.push({ w, body: await webp(c) }); }
  const top = widths[widths.length - 1];
  return { files, widths, width: top, height: Math.round((bmp.height * top) / bmp.width), bytes: files.reduce((n, f) => n + f.body.size, 0) };
}
