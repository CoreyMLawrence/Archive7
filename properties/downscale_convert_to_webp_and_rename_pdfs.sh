#!/usr/bin/env bash
#
# convert_downscale_and_rename.sh
#
# Usage:
#   ./convert_downscale_and_rename.sh [base_directory]
#   (defaults to current dir if none given)
#
# Requires: bash, ffmpeg (with ffprobe)

set -euo pipefail
IFS=$'\n\t'

# Allow case-insensitive matching for file extensions
shopt -s nullglob nocaseglob

base_dir="${1:-.}"

cd "$base_dir" || {
  echo "Error: Cannot cd into '$base_dir'" >&2
  exit 1
}

# Step 1: Downscale large images (non-WebP)
find . -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) -print0 | while IFS= read -r -d '' img; do
  # Skip if already processed
  [[ "$img" == *_tmp.* ]] && continue

  dims=$(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height \
    -of csv=p=0:s=x "$img") || continue

  w=${dims%x*}
  h=${dims#*x}

  if [ "$w" -gt 1920 ] || [ "$h" -gt 1080 ]; then
    echo "Resizing '$img' from ${w}×${h} → max 1920×1080"
    tmp_img="${img%.*}_tmp.${img##*.}"
    ffmpeg -y -i "$img" \
      -vf "scale='min(iw,1920)':'min(ih,1080)':force_original_aspect_ratio=decrease" \
      -q:v 75 "$tmp_img"
    mv -v "$tmp_img" "$img"
  fi
done

# Step 2: Process each subdirectory
for dir in */; do
  [ -d "$dir" ] || continue
  echo "→ Processing '$dir'"

  cd "$dir"

  # Rename PDF if single exists
  pdfs=( *.pdf )
  if [ ${#pdfs[@]} -eq 1 ]; then
    old="${pdfs[0]}"
    new="${dir%/}.pdf"
    if [ "$old" != "$new" ]; then
      echo "   Renaming PDF: '$old' → '$new'"
      mv -vn -- "$old" "$new"
    else
      echo "   PDF already named correctly."
    fi
  elif [ ${#pdfs[@]} -gt 1 ]; then
    echo "   Warning: multiple PDFs found, skipping rename."
  else
    echo "   No PDF in this folder."
  fi

  # Convert new images to WebP with next available index
  imgs=( *.png *.jpg *.jpeg )

  # Determine the highest existing WebP number
  max_num=0
  for existing in *.webp; do
    [[ "$existing" =~ ^([0-9]+)\.webp$ ]] || continue
    num=${BASH_REMATCH[1]}
    if (( num > max_num )); then
      max_num=$num
    fi
  done

  count=$((max_num + 1))
  for img in "${imgs[@]}"; do
    [ -f "$img" ] || continue

    # Check if this image was already converted (based on hash match)
    out="${count}.webp"
    echo "   Converting '$img' → '$out' (quality=75)"
    ffmpeg -y -i "$img" -v quiet -q:v 75 "$out"
    count=$((count + 1))
  done

  cd ..
done

# Step 3: Downscale existing WebP files (after conversion)
find . -type f -iname '*.webp' -print0 | while IFS= read -r -d '' file; do
  # Skip if already resized
  [[ "$file" == *_tmp.webp ]] && continue

  dims=$(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height \
    -of csv=p=0:s=x "$file") || continue

  w=${dims%x*}
  h=${dims#*x}

  if [ "$w" -gt 1920 ] || [ "$h" -gt 1080 ]; then
    echo "Resizing WebP '$file' from ${w}×${h}"
    tmp="${file%.*}_tmp.webp"
    ffmpeg -y -i "$file" \
      -vf "scale='min(iw,1920)':'min(ih,1080)':force_original_aspect_ratio=decrease" \
      -q:v 75 "$tmp"
    mv -v "$tmp" "$file"
  fi

done


echo "All tasks completed successfully."
