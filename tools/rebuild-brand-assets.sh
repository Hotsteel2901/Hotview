#!/bin/sh
# Dependencies: Inkscape and ImageMagick 7. Run from any working directory.
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cp docs/favicon.svg packaging/icons/hotview.svg
for n in 16 24 32 48 64 128 256 512 1024; do
  inkscape docs/favicon.svg --export-width="$n" --export-filename="packaging/icons/hotview-$n.png"
done
magick packaging/icons/hotview-16.png packaging/icons/hotview-24.png packaging/icons/hotview-32.png \
  packaging/icons/hotview-48.png packaging/icons/hotview-64.png packaging/icons/hotview-128.png \
  packaging/icons/hotview-256.png packaging/icons/hotview.ico
cp packaging/icons/hotview-512.png docs/icon-512.png
inkscape docs/favicon.svg --export-width=180 --export-filename=docs/apple-touch-icon.png
temporary=$(mktemp -d)
trap 'rm -rf "$temporary"' 0 1 2 3 15
inkscape docs/field.svg --export-width=700 --export-filename="$temporary/field.png"
magick -size 1200x630 xc:'#171320' "$temporary/field.png" -gravity East -geometry +40+0 -composite \
  -gravity West -font DejaVu-Sans-Bold -pointsize 83 -fill '#f6ebfc' -annotate +72-55 'Hotview.' \
  -font DejaVu-Sans -pointsize 22 -fill '#d4c3ff' -annotate +75+27 'LOCAL MEDIA VIEWER' docs/og-image.png
