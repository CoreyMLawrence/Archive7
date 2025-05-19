# Set input and base output name
$input = ".\original.mp4"
$outputBase = "hero"

# Define output formats with desired widths
$formats = @(
    @{ Name = "mobile"; Width = 1080 },
    @{ Name = "tablet"; Width = 1280 },
    @{ Name = "desktop"; Width = 1920 }
)

# Loop through each format and generate the video
foreach ($format in $formats) {
    $outputFile = "$($outputBase)_$($format.Name).mp4"
    ffmpeg -i $input `
        -vf "scale=w=$($format.Width):-2:force_original_aspect_ratio=decrease" `
        -c:v libx264 `
        -preset slow `
        -movflags +faststart `
        -an `
        $outputFile
}
