# Creates the public "Gnome Tavern Crawl" from the deployer wallet and funds its reward pool.
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\make-crawl.ps1
# Optional: -PoolGnot 100 -PerFinishGnot 2
param([int]$PoolGnot = 100, [int]$PerFinishGnot = 2)

$ErrorActionPreference = "Stop"
$Remote = "https://rpc.onyx.testnets.gno.land:443"
$Me     = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth = "gno.land/r/$Me/wanderhat/v1"
$Title  = "The Gnome Tavern Crawl"
$Stops  = "usernames,hearthstitch,taproom,wugnot"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex"
  $d = $r.result.response.ResponseBase.Data
  if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
}
function Get-NextId { $s = Query "vm/qeval" "$Hearth.nextCrawlID"; if ($s -match '\((\d+)') { return [int]$Matches[1] } else { return -1 } }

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

$before = Get-NextId
Write-Host "Crawl: '$Title'  route: $Stops  pool: $PoolGnot GNOT  per finisher: $PerFinishGnot GNOT" -ForegroundColor Cyan
$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

Write-Host "1/2 creating the crawl ..." -ForegroundColor Cyan
if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func CreateCrawl -gas-fee 1000000ugnot -gas-wanted 60000000 -args `"$Title`" -args `"$Stops`" -args false -args `"`"") -ne 0) {
  $script:pw = $null; Write-Host "FAILED creating. Copy the error above to Claude." -ForegroundColor Red; exit 1 }

$id = -1
for ($i = 0; $i -lt 10; $i++) { Start-Sleep -Seconds 3; $n = Get-NextId; if ($n -gt $before) { $id = $n; break } }
if ($id -lt 1) { $script:pw = $null; Write-Host "Created, but could not read the new crawl id. Tell Claude." -ForegroundColor Yellow; exit 1 }
Write-Host "   crawl id is $id" -ForegroundColor Green

Write-Host "2/2 funding it with $PoolGnot GNOT ..." -ForegroundColor Cyan
$send = [int64]$PoolGnot * 1000000; $per = [int64]$PerFinishGnot * 1000000
if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func FundCrawl -send ${send}ugnot -gas-fee 1000000ugnot -gas-wanted 60000000 -args `"$id`" -args $per") -ne 0) {
  $script:pw = $null; Write-Host "FAILED funding crawl $id. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
$script:pw = $null
Write-Host "`nDone: https://wanderhat.vercel.app/crawls/$id  Tell Claude." -ForegroundColor Green
