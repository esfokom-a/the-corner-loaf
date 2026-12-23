import { stat, readdir } from "node:fs/promises";
import { runnerImport } from "vite";
const {
  module: { menuItems },
} = await runnerImport("./ts/menu-data.ts");
for (const { photo } of menuItems) {
  if (!photo.smallSrc || photo.smallSrc === photo.src)
    throw new Error("Missing responsive image for " + photo.src);
  for (const file of [photo.src, photo.smallSrc]) {
    const { size } = await stat(file);
    if (!size || size > (file === photo.smallSrc ? 20000 : 120000))
      throw new Error("Check image size: " + file);
  }
}
let total = 0;
for (const file of await readdir("assets", { recursive: true })) {
  const info = await stat("assets/" + file);
  if (info.isFile()) total += info.size;
}
if (total > 1500000)
  throw new Error("Published assets exceed 1.5 MB: " + total);
console.log("Published assets (bytes):", total);
