# Path to the source index.html
$sourceFile = ".\index.html"

# Get all subdirectories in the current directory
$subDirs = Get-ChildItem -Directory

foreach ($dir in $subDirs) {
    $targetFile = Join-Path $dir.FullName "index.html"
    Copy-Item -Path $sourceFile -Destination $targetFile -Force
    Write-Host "Copied to $targetFile"
}
