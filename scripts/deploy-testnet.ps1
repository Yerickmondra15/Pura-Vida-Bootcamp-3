param([string]$Identity = 'dfm-deployer')
$ErrorActionPreference = 'Stop'
function Check { if ($LASTEXITCODE -ne 0) { throw "Command failed: $LASTEXITCODE" } }
$root = Split-Path -Parent $PSScriptRoot
Push-Location (Join-Path $root 'contract')
try {
    cargo test; Check
    stellar contract build; Check
    $wasm = Join-Path (Get-Location) 'target/wasm32v1-none/release/dont_forget_me.wasm'
    if (!(Test-Path $wasm)) { throw "WASM not found: $wasm" }
    $output = stellar contract deploy --wasm $wasm --source-account $Identity --network testnet
    Check
    $contract = ($output | Where-Object { $_ -match '^C[A-Z2-7]{55}$' } | Select-Object -Last 1)
    if (!$contract) { throw "Could not detect contract ID. Inspect CLI output before redeploying." }
    node (Join-Path $PSScriptRoot 'set-deployment.mjs') $contract; Check
    Write-Host "Testnet contract: $contract"
} finally { Pop-Location }
