# PowerShell script to add dropdown menu support to all property pages
# This script adds the dropdown CSS and JS includes to all AG property pages

$propertyDirectories = Get-ChildItem -Path "properties" -Directory | Where-Object {$_.Name -like "ag-*"}

Write-Host "Found $($propertyDirectories.Count) AG property directories"

foreach ($dir in $propertyDirectories) {
    $indexPath = Join-Path $dir.FullName "index.html"
    
    if (Test-Path $indexPath) {
        Write-Host "Processing: $($dir.Name)"
        
        # Read the file content
        $content = Get-Content $indexPath -Raw
        
        # Check if dropdown CSS is already added
        if ($content -notmatch "dropdown-menu\.css") {
            # Add dropdown CSS after header.css
            $content = $content -replace '(\s+<link rel="stylesheet" href="../../css/header\.css" />)', "`$1`n    <link rel=""stylesheet"" href=""../../css/dropdown-menu.css"" />"
            Write-Host "  Added dropdown CSS"
        }
        
        # Check if dropdown JS is already added
        if ($content -notmatch "dropdown-menu\.js") {
            # Add dropdown JS after header.js
            $content = $content -replace '(\s+<script src="../../js/header\.js"></script>)', "`$1`n    <script src=""../../js/dropdown-menu.js""></script>"
            Write-Host "  Added dropdown JS"
        }
        
        # Write the content back
        Set-Content $indexPath $content -NoNewline
        Write-Host "  Updated: $indexPath"
    } else {
        Write-Host "No index.html found in: $($dir.Name)"
    }
}

Write-Host "Dropdown support added to all AG property pages!"
