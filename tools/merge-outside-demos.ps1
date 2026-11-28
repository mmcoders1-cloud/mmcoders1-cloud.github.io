<#
  merge-outside-demos.ps1

  Purpose : moves the demos that still live outside sites\ into sites\ and
            rewrites portfolio\js\data.js so every portfolio link keeps working.
  Usage   : powershell -ExecutionPolicy Bypass -File .\tools\merge-outside-demos.ps1
  Options : -ArchiveDuplicates
            moves the old duplicate folders (permision, attar, yadaki, b2b,
            sarati, bazargani, azmon) to ..\_archive_outside_demos instead of
            leaving them in the web root. Nothing is deleted.
  Safe to re-run: already-moved items are skipped.
#>
[CmdletBinding()]
param([switch]$ArchiveDuplicates)

$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $PSScriptRoot
$sites = Join-Path $root 'sites'
$utf8  = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path -LiteralPath $sites)) { throw "sites folder not found: $sites" }

function Move-Demo {
    param([string]$Source, [string]$Target)
    $src = Join-Path $root $Source
    $dst = Join-Path $sites $Target
    if (-not (Test-Path -LiteralPath $src)) { Write-Host "  skip (not found): $Source"; return }
    if (Test-Path -LiteralPath $dst)       { Write-Host "  skip (target exists): sites/$Target"; return }
    $parent = Split-Path -Parent $dst
    if (-not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    Move-Item -LiteralPath $src -Destination $dst
    Write-Host "  moved: $Source -> sites/$Target"
}

Write-Host '==> 1/3  move demos into sites\'

$moves = [ordered]@{
    'ghofehara'                        = 'ghofehara'
    'religious'                        = 'religious'
    'other\kodbazar'                   = 'kodbazar'
    'other\income-dashboard-demo.html' = 'income-dashboard\index.html'
    'others\kardan'                    = 'kardan'
    'others\nextlevel-gaming'          = 'nextlevel-gaming'
    'others\moto-school'               = 'moto-school'
}
foreach ($source in $moves.Keys) {
    Move-Demo -Source $source -Target $moves[$source]
}

foreach ($name in @('other', 'others')) {
    $dir = Join-Path $root $name
    if (Test-Path -LiteralPath $dir) {
        $items = @(Get-ChildItem -LiteralPath $dir -Force)
        if ($items.Count -eq 0) {
            Remove-Item -LiteralPath $dir
            Write-Host "  removed empty folder: $name"
        }
    }
}

Write-Host '==> 2/3  rewrite demo paths in portfolio\js\data.js'
$dataPath = Join-Path $root 'portfolio\js\data.js'
if (-not (Test-Path -LiteralPath $dataPath)) { throw "data.js not found: $dataPath" }
$txt = [System.IO.File]::ReadAllText($dataPath)

$repl = [ordered]@{
    '"ghofehara/'                        = '"sites/ghofehara/'
    '"religious/'                        = '"sites/religious/'
    '"other/kodbazar/'                   = '"sites/kodbazar/'
    '"other/income-dashboard-demo.html"' = '"sites/income-dashboard/index.html"'
    '"others/kardan/'                    = '"sites/kardan/'
    '"others/nextlevel-gaming/'          = '"sites/nextlevel-gaming/'
    '"others/moto-school/'               = '"sites/moto-school/'
}
foreach ($from in $repl.Keys) {
    if ($txt.Contains($from)) {
        $txt = $txt.Replace($from, $repl[$from])
        Write-Host "  path updated: $from -> $($repl[$from])"
    }
}
[System.IO.File]::WriteAllText($dataPath, $txt, $utf8)

Write-Host '==> 3/3  cleanup and check'
$probe = Join-Path $root '_probe_write.txt'
if (Test-Path -LiteralPath $probe) {
    Remove-Item -LiteralPath $probe
    Write-Host '  removed leftover probe file'
}

if ($ArchiveDuplicates) {
    $archive = Join-Path (Split-Path -Parent $root) '_archive_outside_demos'
    New-Item -ItemType Directory -Path $archive -Force | Out-Null
    $dups = [ordered]@{
        'permision' = 'dastresi'
        'attar'     = 'attari'
        'yadaki'    = 'yadak'
        'b2b'       = 'b2b'
        'sarati'    = 'sarati'
        'bazargani' = 'bazargani'
        'azmon'     = 'azmon'
    }
    foreach ($name in $dups.Keys) {
        $src  = Join-Path $root $name
        $keep = Join-Path $sites $dups[$name]
        if ((Test-Path -LiteralPath $src) -and (Test-Path -LiteralPath $keep)) {
            $dst = Join-Path $archive $name
            if (Test-Path -LiteralPath $dst) {
                $dst = '{0}-{1}' -f $dst, (Get-Date -Format 'yyyyMMdd-HHmmss')
            }
            Move-Item -LiteralPath $src -Destination $dst
            Write-Host "  archived duplicate: $name -> $dst"
        }
    }
}

$projectCount = [regex]::Matches($txt, '"id":\s*"').Count
$externalLeft = @($moves.Keys | Where-Object { Test-Path -LiteralPath (Join-Path $root $_) }).Count

Write-Host ''
Write-Host "projects in data.js : $projectCount  (expected 51)"
Write-Host "outside demos left  : $externalLeft  (expected 0)"
Write-Host ''
Write-Host 'Done. Open index.html and check the seven new cards:'
Write-Host '  ghofehara (4.5) | kardan (8.5) | religious (11.5) | nextlevel-gaming (15.5)'
Write-Host '  kodbazar (17.5) | moto-school (19.5) | income-dashboard (24.5)'
