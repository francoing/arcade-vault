# Hook PostToolUse (Write|Edit) de arcade-vault.
# Lee el payload JSON del hook por stdin, formatea con Prettier y, si es JS/TS, lintea con ESLint.
# No bloquea nunca: solo informa los problemas de ESLint que no se pudieron auto-corregir.
$ErrorActionPreference = 'SilentlyContinue'

$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
try { $data = $raw | ConvertFrom-Json } catch { exit 0 }

# Ruta del archivo tocado por Write/Edit
$file = $null
if ($data.tool_input.file_path) { $file = $data.tool_input.file_path }
elseif ($data.tool_response.filePath) { $file = $data.tool_response.filePath }
if (-not $file -or -not (Test-Path -LiteralPath $file)) { exit 0 }

# Raiz del proyecto: este script vive en .claude\hooks\
$projectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$full = (Resolve-Path -LiteralPath $file).Path

# Solo archivos dentro del proyecto
if (-not $full.StartsWith($projectRoot, [StringComparison]::OrdinalIgnoreCase)) { exit 0 }
Set-Location $projectRoot

$prettier = Join-Path $projectRoot 'node_modules\.bin\prettier.cmd'
$eslint   = Join-Path $projectRoot 'node_modules\.bin\eslint.cmd'
$ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()

# 1) Prettier sobre cualquier archivo soportado (--ignore-unknown omite el resto sin error)
if (Test-Path $prettier) { & $prettier --write --ignore-unknown $full *> $null }

# 2) ESLint --fix solo en archivos JS/TS
$msg = $null
if (@('.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs') -contains $ext -and (Test-Path $eslint)) {
    $out = & $eslint --fix $full 2>&1
    if ($LASTEXITCODE -ne 0 -and $out) { $msg = ($out | Out-String) }
}

# 3) Reportar (sin bloquear) lo que ESLint no pudo auto-corregir
if ($msg) {
    @{ systemMessage = "ESLint: problemas no auto-corregibles en $full`n$msg" } | ConvertTo-Json -Compress
}
exit 0
