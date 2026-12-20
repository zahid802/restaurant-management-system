#!/bin/bash
# Downloads the food photos from the links I saved in
# tools/food-photos.json and compresses them for the website
# (max 1100px wide, jpg quality 80 - same settings as on my PC).
# Used once by the GitHub Action because uploading the photo files
# directly from my side kept failing.

mkdir -p public/images

fetch() {
  name="$1"; url="$2"
  out="public/images/$name.jpg"
  if [ -s "$out" ]; then echo "already have $name"; return; fi
  echo "downloading $name ..."
  curl -fsSL --retry 3 "$url" -o /tmp/img.bin || { echo "FAILED download $name"; return; }
  # first try ImageMagick
  if convert /tmp/img.bin -auto-orient -resize '1100x1100>' -quality 80 "$out" 2>/dev/null; then
    echo "ok $name ($(du -k "$out" | cut -f1) KB)"
  else
    # fallback: python pillow
    pip install pillow -q
    python3 -c "
from PIL import Image
img = Image.open('/tmp/img.bin').convert('RGB')
w, h = img.size
if w > 1100:
    img = img.resize((1100, int(h * 1100 / w)), Image.LANCZOS)
img.save('$out', 'JPEG', quality=80, optimize=True)
" || { echo "FAILED convert $name"; return; }
    echo "ok $name (pillow)"
  fi
}

node -e "const m=require('./tools/food-photos.json'); for (const [k,v] of Object.entries(m)) console.log(k+' '+v);" | \
while read -r name url; do fetch "$name" "$url"; done

echo "---- images ready ----"
ls -la public/images/
