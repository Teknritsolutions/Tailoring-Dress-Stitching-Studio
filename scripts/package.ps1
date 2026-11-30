$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$archivePath = Join-Path $projectRoot 'aurel-atelier.zip'
$files = @()
foreach ($folder in @('assets','pages','documentation','scripts')) {
    $files += Get-ChildItem -LiteralPath (Join-Path $projectRoot $folder) -Recurse -File
}
foreach ($name in @('index.html','README.md','QUALITY-AUDIT.md','sitemap.xml','robots.txt','package.json','package-lock.json','.prettierignore')) {
    $files += Get-Item -LiteralPath (Join-Path $projectRoot $name)
}
$files += Get-ChildItem -LiteralPath (Join-Path $projectRoot 'tests') -File | Where-Object { $_.Extension -in @('.cjs','.json','.md') }
$stream = [IO.File]::Open($archivePath, [IO.FileMode]::Create)
$archive = New-Object IO.Compression.ZipArchive($stream, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($file in $files) {
        $resolved = [IO.Path]::GetFullPath($file.FullName)
        if (-not $resolved.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'File outside project' }
        $relative = $resolved.Substring($projectRoot.Length + 1).Replace('\','/')
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $resolved, ('aurel-atelier/' + $relative), [IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally { $archive.Dispose(); $stream.Dispose() }
$verify = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    $pages = @($verify.Entries | Where-Object { $_.FullName -match '/pages/[^/]+\.html$' }).Count
    $images = @($verify.Entries | Where-Object { $_.FullName -match '\.webp$' }).Count
    if ($pages -ne 12 -or $images -ne 107) { throw "Unexpected archive counts: pages=$pages images=$images" }
    "Verified archive: $pages pages, $images images, $($verify.Entries.Count) files."
} finally { $verify.Dispose() }
Get-Item -LiteralPath $archivePath | Select-Object FullName,Length
