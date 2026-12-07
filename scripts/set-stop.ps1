# Turns a stop on or off on the Hearth (owner/curator key).
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\set-stop.ps1 gnoel off
param([Parameter(Mandatory)][string]$Key, [ValidateSet('on','off')][string]$State = 'off')

$ErrorActionPreference = "Stop"
$env:Path = "C:\Users\USER\sdk\go\bin;C:\Users\USER\go\bin;" + $env:Path
$Repo   = Split-Path -Parent $PSScriptRoot
$Remote = "https://rpc.onyx.testnets.gno.land:443"
$Me     = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth = "gno.land/r/$Me/wanderhat/v1"
$Stage  = Join-Path $env:TEMP "wanderhat-stops"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex"
  $d = $r.result.response.ResponseBase.Data
  if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
}
function Test-StopOpen($key) { return (Query "vm/qeval" "$Hearth.StopActive(`"$key`")") -like "(true*" }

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
function Q($s) { return '"' + ($s -replace '"', '\"') + '"' }

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
$active = if ($State -eq 'on') { 'true' } else { 'false' }
Write-Host "turning stop $Key $State ..." -ForegroundColor Cyan
if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func SetStopActive -gas-fee 1000000ugnot -gas-wanted 60000000 -args `"$Key`" -args $active") -ne 0) {
  Write-Host "FAILED. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
$script:pw = $null
Write-Host "`nDone: $Key is $State. Tell Claude." -ForegroundColor Green
