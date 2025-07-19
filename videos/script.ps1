# Set input and base output name
$input = ".\original.mp4"
$outputBase = "hero"

$formats = @(
    @{ Name = "mobile"; Width = 1080 },
    @{ Name = "tablet"; Width = 1280 },
    @{ Name = "desktop"; Width = 1920 }
)

foreach ($format in $formats) {
    $outputFile = "$($outputBase)_$($format.Name).mp4"
    ffmpeg -i $input `
        -vf "scale=w=$($format.Width):-2:force_original_aspect_ratio=decrease,fps=24" `
        -map 0:v:0 -map_metadata -1 `
        -c:v libx264 `
        -profile:v high `
        -pix_fmt yuv420p `
        -crf 30 `
        -preset veryslow `
        -tune film `
        -b:v 0 `
        -g 300 -keyint_min 300 `
        -movflags +faststart `
        -an `
        -y `
        $outputFile
}
