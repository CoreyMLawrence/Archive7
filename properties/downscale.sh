#!/usr/bin/env bash
#
# downscale_webp.sh
#
# Usage:
#   ./downscale_webp.sh [base_directory]
#   (defaults to current dir if none given)
#
# Requires: bash, ffmpeg (with ffprobe)

set -euo pipefail
IFS=$'\n\t'
shopt -s nullglob nocaseglob

base_dir="${1:-.}"
cd "$base_dir" || { echo "Cannot cd into $base_dir"; exit 1; }

# find all webp files
find . -type f -iname '*.webp' | while IFS= read -r file; do
  # get width and height
  dims=$(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height \
    -of csv=p=0:s=x "$file")
  w=${dims%x*}
  h=${dims#*x}

  if [ "$w" -gt 1920 ] || [ "$h" -gt 1080 ]; then
    echo "Resizing '$file' from ${w}×${h}"
    tmp="${file%.*}_tmp.webp"
    ffmpeg -y -i "$file" \
      -vf "scale='min(iw,1920)':'min(ih,1080)':force_original_aspect_ratio=decrease" \
      -q:v 75 "$tmp"
    mv -v "$tmp" "$file"
  fi
done

echo "Done."
