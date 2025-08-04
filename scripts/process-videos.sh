#!/bin/bash

# Video processing script for GitHub Actions
# This script processes videos downloaded from Sanity and creates optimized versions

set -e  # Exit on any error

SRC_DIR="build/src/sanity-videos"
DEST_DIR="build/src/sanity-videos"
TEMP_DIR="temp-video-processing"

# Create temp directory for processing
mkdir -p "$TEMP_DIR"

echo "🎬 Starting video processing..."

# Check if FFmpeg is available
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️  FFmpeg not found, skipping video processing"
    echo "💡 Videos will be used as-is from Sanity"
    exit 0
fi

# Process each video in the source directory
processed_count=0
failed_count=0

for input in "$SRC_DIR"/*.mp4; do
    # Skip if no files found
    if [ ! -f "$input" ]; then
        echo "ℹ️  No MP4 files found in $SRC_DIR"
        break
    fi
    
    filename=$(basename "$input" .mp4)
    echo "🎥 Processing: $filename"
    
    # Check if this is a hero video (needs multiple formats)
    if [[ "$filename" == hero-* ]]; then
        # Extract the base name (e.g., "hero" from "hero-mobile")
        base_name=$(echo "$filename" | sed 's/-mobile\|-tablet\|-desktop//')
        
        # Define formats for hero videos
        formats=(
            "mobile:1080"
            "tablet:1280" 
            "desktop:1920"
        )
        
        format_success=true
        
        for format in "${formats[@]}"; do
            IFS=':' read -r format_name width <<< "$format"
            output_file="$DEST_DIR/${base_name}-${format_name}.mp4"
            
            echo "  📱 Creating ${format_name} version (${width}px width)..."
            
            if ffmpeg -i "$input" \
                -vf "scale=w=${width}:-2:force_original_aspect_ratio=decrease,fps=24" \
                -map 0:v:0 -map_metadata -1 \
                -c:v libx264 \
                -profile:v high \
                -pix_fmt yuv420p \
                -crf 30 \
                -preset veryslow \
                -tune film \
                -b:v 0 \
                -g 300 -keyint_min 300 \
                -movflags +faststart \
                -an \
                -y "$output_file" 2>/dev/null; then
                echo "  ✅ Created ${format_name} version"
            else
                echo "  ⚠️  Failed to create ${format_name} version, using original"
                # Use platform-appropriate copy command
                if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
                    cp "$input" "$output_file" 2>/dev/null || copy "$input" "$output_file" 2>/dev/null
                else
                    cp "$input" "$output_file"
                fi
                format_success=false
            fi
        done
        
        # Remove the original file since we now have format-specific versions
        rm -f "$input"
        
        if [ "$format_success" = true ]; then
            ((processed_count++))
        else
            ((failed_count++))
        fi
        
    else
        # For non-hero videos, just optimize the single file
        echo "  🔧 Optimizing single video..."
        
        temp_file="$TEMP_DIR/${filename}_optimized.mp4"
        
        if ffmpeg -i "$input" \
            -vf "scale=w=1920:-2:force_original_aspect_ratio=decrease,fps=24" \
            -map 0:v:0 -map_metadata -1 \
            -c:v libx264 \
            -profile:v high \
            -pix_fmt yuv420p \
            -crf 30 \
            -preset veryslow \
            -tune film \
            -b:v 0 \
            -g 300 -keyint_min 300 \
            -movflags +faststart \
            -an \
            -y "$temp_file" 2>/dev/null; then
            # Replace original with optimized version
            mv "$temp_file" "$input"
            echo "  ✅ Optimized video"
            ((processed_count++))
        else
            echo "  ⚠️  Failed to optimize, keeping original"
            # Remove temp file if it exists
            rm -f "$temp_file" 2>/dev/null || true
            ((failed_count++))
        fi
    fi
done

echo "✅ Video processing summary: $processed_count processed, $failed_count failed"

# Clean up temp directory
rm -rf "$TEMP_DIR"

echo "✅ Video processing complete!" 