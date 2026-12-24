# Build a clean deployment bundle with no live data, keys, .env files or test profiles.
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    node build-iso.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Client build failed' }
    $bundle = Join-Path $PSScriptRoot ('work/beta-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path "$bundle/iso", "$bundle/outputs" | Out-Null
    Copy-Item -Path '.dockerignore','realm.cjs','brand.cjs','crest.svg','admin.cjs','admin.html','version.json','authority.js','clockwork.cjs','simulation.cjs','invitations.cjs','backup.cjs','Dockerfile','compose.yaml','Caddyfile','Start-IdleQwest.cmd','Open-Admin.cmd' -Destination $bundle
    Copy-Item -Path 'iso/*.js' -Destination "$bundle/iso"
    Copy-Item -Path 'outputs/Hosting.md','outputs/Administration.md','outputs/Dashboard.jpg','outputs/IdleQwest3D.html','outputs/Realm.md','outputs/Waiting-line.jpg' -Destination "$bundle/outputs"
    $zip = Join-Path $PSScriptRoot 'outputs/IdleQwest-Beta.zip'
    [IO.Compression.ZipFile]::CreateFromDirectory($bundle, "$bundle.zip")
    Copy-Item -LiteralPath "$bundle.zip" -Destination $zip -Force
    Write-Output $zip
} finally {
    Pop-Location
}
