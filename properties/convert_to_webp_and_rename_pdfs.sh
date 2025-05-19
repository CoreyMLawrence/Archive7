#!/usr/bin/env bash
#
# convert_to_webp_and_rename_pdfs.sh
#
# Usage:
#   ./convert_to_webp_and_rename_pdfs.sh [base_directory]
#   (defaults to current dir if none given)
#
# Requires: bash, ffmpeg

set -euo pipefail
IFS=$'\n\t'

# where to start (defaults to pwd)
base_dir="${1:-.}"

# allow *.PNG, *.JPG, etc
shopt -s nullglob nocaseglob

cd "$base_dir" || {
  echo "Error: Cannot cd into '$base_dir'" >&2
  exit 1
}

for dir in */; do
  [ -d "$dir" ] || continue
  echo "→ Processing '$dir'"

  cd "$dir"

  # 1) Rename PDF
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

  # 2) Convert images to webp
  imgs=( *.png *.jpg *.jpeg )
  count=1
  for img in "${imgs[@]}"; do
    [ -f "$img" ] || continue
    out="${count}.webp"
    echo "   Converting '$img' → '$out' (quality=75)"
    ffmpeg -y -i "$img" -v quiet -q:v 75 "$out"
    count=$((count + 1))
  done

  cd ..
done

echo "All done."
