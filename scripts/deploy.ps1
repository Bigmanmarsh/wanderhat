# Deploys Wanderhat to the onyx-1 testnet with the wanderhat-deployer key.
# Asks for the key password once (it is never saved or shown).
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\deploy.ps1

$ErrorActionPreference = "Stop"
$env:Path = "C:\Users\USER\sdk\go\bin;C:\Users\USER\go\bin;" + $env:Path
$Repo   = Split-Path -Parent $PSScriptRoot
$Remote = "https://rpc.onyx.testnets.gno.land:443"
$Me     = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Stage  = Join-Path $env:TEMP "wanderhat-deploy"

# folder -> on-chain path, in dependency order
$Pkgs = @(
  @{ Dir = "gno\p\gnomeart";               Path = "gno.land/p/$Me/gnomeart/v0" },
  @{ Dir = "gno\r\wanderhat";              Path = "gno.land/r/$Me/wanderhat/v0" },
  @{ Dir = "gno\r\stops\usernames";        Path = "gno.land/r/$Me/wanderhat/stops/usernames/v0" },
  @{ Dir = "gno\r\stops\taproom";          Path = "gno.land/r/$Me/wanderhat/stops/taproom/v0" },
  @{ Dir = "gno\r\stops\hearthstitch";     Path = "gno.land/r/$Me/wanderhat/stops/hearthstitch/v0" }
)

function Test-OnChain($path) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($path) | ForEach-Object { $_.ToString("x2") })
  $r = Invoke-RestMethod "$Remote/abci_query?path=%22vm/qfile%22&data=0x$hex"
  return [bool]$r.result.response.ResponseBase.Data
}

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$pw  = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

foreach ($p in $Pkgs) {
  if (Test-OnChain $p.Path) { Write-Host "already on chain: $($p.Path)" -ForegroundColor DarkGray; continue }

  # stage a copy without test files (tests use local stand-ins that do not exist on chain)
  $dst = Join-Path $Stage ($p.Dir -replace '\\', '_')
  if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
  New-Item -ItemType Directory -Force $dst | Out-Null
  Get-ChildItem (Join-Path $Repo $p.Dir) -File |
    Where-Object { $_.Name -notlike "*_test.gno" -and $_.Name -notlike "*_filetest.gno" } |
    Copy-Item -Destination $dst

  Write-Host "deploying $($p.Path) ..." -ForegroundColor Cyan
  $pw | gnokey maketx addpkg -pkgdir $dst -pkgpath $p.Path `
      -gas-fee 1000000ugnot -gas-wanted 900000000 -max-deposit 40000000ugnot `
      -broadcast -chainid onyx-1 -remote $Remote -insecure-password-stdin wanderhat-deployer
  if ($LASTEXITCODE -ne 0) { Write-Host "FAILED on $($p.Path). Copy the error above to Claude." -ForegroundColor Red; exit 1 }

  # wait until the package is live before deploying the next one that imports it
  for ($i = 0; $i -lt 30 -and -not (Test-OnChain $p.Path); $i++) { Start-Sleep -Seconds 5 }
  if (-not (Test-OnChain $p.Path)) { Write-Host "Not visible after 150 s: $($p.Path). Tell Claude." -ForegroundColor Red; exit 1 }
  Write-Host "live: $($p.Path)" -ForegroundColor Green
}

$pw = $null
Write-Host "`nAll done. Tell Claude 'deployed'." -ForegroundColor Green
