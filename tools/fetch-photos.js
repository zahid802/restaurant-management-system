/* ==================================================================
   fetch-photos.js
   Downloads the food photos listed in tools/food-photos.json into
   public/images/ so the menu shows real pictures even when the
   photo files are not in the repository (for example right after
   cloning, or while building on Vercel).

   - Skips any photo that already exists (so it never re-downloads)
   - Never throws: if the internet is not available the site still
     installs and runs, just without the photos
   ================================================================== */

const fs = require("fs");
const path = require("path");

const links = require("./food-photos.json");
const outDir = path.join(__dirname, "..", "public", "images");

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  for (const [name, url] of Object.entries(links)) {
    const out = path.join(outDir, name + ".jpg");

    if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
      console.log("already have " + name);
      continue;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(out, buf);
      console.log("downloaded " + name + " (" + Math.round(buf.length / 1024) + " KB)");
    } catch (err) {
      console.log("could not download " + name + " (" + err.message + ")");
    }
  }
}

main()
  .then(() => console.log("photo check done"))
  .catch(() => console.log("photo check skipped"));
