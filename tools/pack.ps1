# Entrada de compatibilidad. La lógica de versiones está en entrega.cjs.
$ErrorActionPreference = 'Stop'
& node (Join-Path $PSScriptRoot 'entrega.cjs') --actual
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar la entrega.' }
