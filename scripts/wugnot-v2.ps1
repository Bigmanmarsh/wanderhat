# Deploys the Wrapped GNOT checker v2 and points the "wugnot" stop at it.
# v2 proves real wrapping (balance AND total supply must grow), so a gift of
# wugnot no longer earns the stamp. Stamps already earned are kept.
# Asks for the wanderhat-deployer password once (never saved or shown).
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\wugnot-v2.ps1

$ErrorActionPreference = "Stop"
$env:Path = "C:\Users\USER\sdk\go\bin;C:\Users\USER\go\bin;" + $env:Path
$Repo   = Split-Path -Parent $PSScriptRoot
$Remote = "https://rpc.onyx.testnets.gno.land:443"
$Me     = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth = "gno.land/r/$Me/wanderhat/v1"
$V2     = "gno.land/r/$Me/wanderhat/stops/wugnot/v2"
$Stage  = Join-Path $env:TEMP "wanderhat-wugnot-v2"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  # the testnet RPC sometimes answers 502 Bad Gateway: retry a few times
  for ($t = 1; ; $t++) {
    try { $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex"; break }
    catch { if ($t -ge 8) { throw }; Write-Host "  testnet busy, retrying ($t)..." -ForegroundColor DarkGray; Start-Sleep -Seconds 3 }
  }
  $d = $r.result.response.ResponseBase.Data
  if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
}
function Test-OnChain($path) { return [bool](Query "vm/qfile" $path) }

function Invoke-Gnokey($argLine) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = "C:\Users\USER\go\bin\gnokey.exe"
  $psi.Arguments = $argLine + " -home `"$GnoHome`" -broadcast -chainid onyx-1 -remote $Remote -insecure-password-stdin wanderhat-deployer"
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.Write($script:pw + "`n")   # bare \n: gnokey would read \r as part of the password
  $proc.StandardInput.Close()
  $proc.WaitForExit()
  return $proc.ExitCode
}

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

# 1. deploy the checker (skip if already there)
if (Test-OnChain $V2) {
  Write-Host "already on chain: $V2" -ForegroundColor DarkGray
} else {
  if (Test-Path $Stage) { Remove-Item -Recurse -Force $Stage }
  New-Item -ItemType Directory -Force $Stage | Out-Null
  Get-ChildItem (Join-Path $Repo "gno\r\stops\wugnot2") -File |
    Where-Object { $_.Name -notlike "*_test.gno" } | Copy-Item -Destination $Stage
  Write-Host "deploying $V2 ..." -ForegroundColor Cyan
  if ((Invoke-Gnokey ("maketx addpkg -pkgdir `"$Stage`" -pkgpath $V2 " +
      "-gas-fee 200000ugnot -gas-wanted 200000000 -max-deposit 40000000ugnot")) -ne 0) {
    Write-Host "FAILED deploying. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
  for ($i = 0; $i -lt 30 -and -not (Test-OnChain $V2); $i++) { Start-Sleep -Seconds 5 }
  if (-not (Test-OnChain $V2)) { Write-Host "Not visible after 150 s. Tell Claude." -ForegroundColor Red; exit 1 }
  Write-Host "live: $V2" -ForegroundColor Green
}

# 2. point the stop at it
Write-Host "pointing stop wugnot at v2 ..." -ForegroundColor Cyan
if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func SetChecker -gas-fee 1000000ugnot -gas-wanted 60000000 -args wugnot -args $V2") -ne 0) {
  Write-Host "FAILED on SetChecker. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
$script:pw = $null
Write-Host "`nStop wugnot now uses: $(Query 'vm/qeval' "$Hearth.StopChecker(`"wugnot`")")" -ForegroundColor Green
Write-Host "Done. Tell Claude 'deployed'." -ForegroundColor Green
