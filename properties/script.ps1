# Path to the source index.html
$sourceFile = ".\index.html"

# Get all subdirectories in the current directory
$subDirs = Get-ChildItem -Directory

foreach ($dir in $subDirs) {
    $targetFile = Join-Path $dir.FullName "index.html"
    
    if (-Not (Test-Path $targetFile)) {
        Copy-Item -Path $sourceFile -Destination $targetFile
        Write-Host "Copied to $targetFile"
    } else {
        Write-Host "Skipped $targetFile (already exists)"
    }
}
