# Make a public crawl on MAINNET from the deployer wallet and put a GNOT reward on it.
# Shows the plan and asks you to type YES before anything is sent. The password prompt shows stars.
#   powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\fund-crawl.ps1
param(
  [string]$Title = "First crawl on Gno.land mainnet",
  [string]$Stops = "usernames,wugnot,undercroft,seerhall",
  [double]$Total = 6,   # GNOT put in the pool
  [double]$Each  = 1    # GNOT paid to each finisher
)
$ErrorActionPreference = "Stop"
$Me      = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth  = "gno.land/r/$Me/wanderhat/v1"
$Remote  = "https://rpc.gno.land:443"
$ChainId = "gnoland-1"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  for ($i = 0; $i -lt 8; $i++) {
    try {
      $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex" -TimeoutSec 30
      $d = $r.result.response.ResponseBase.Data
      if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
    } catch { Start-Sleep -Seconds 4 }
  }
  throw "mainnet RPC is not answering. Try again in a few minutes."
}
function Get-Gnot { $raw = Query "bank/balances/$Me" ""; if ($raw -match '(\d+)ugnot') { [double]$Matches[1] / 1e6 } else { 0 } }
function Next-Id { $r = Query "vm/qeval" "$Hearth.nextCrawlID"; if ($r -match '\((\d+)') { [int]$Matches[1] } else { -1 } }
function Invoke-Gnokey($argLine) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = "C:\Users\USER\go\bin\gnokey.exe"
  $psi.Arguments = $argLine + " -home `"$GnoHome`" -broadcast -chainid $ChainId -remote $Remote -insecure-password-stdin wanderhat-deployer"
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.Write($script:pw + "`n")
  $proc.StandardInput.Close()
  $proc.WaitForExit()
  return $proc.ExitCode
}
function Q($s) { return '"' + ($s -replace '"', '\"') + '"' }
function Stop-Here($msg) { $script:pw = $null; Write-Host $msg -ForegroundColor Red; exit 1 }

$pool = [int64]($Total * 1e6); $per = [int64]($Each * 1e6)
if ($per -le 0 -or $pool -lt $per) { Stop-Here "The pool must be at least one reward." }
foreach ($k in $Stops.Split(",")) {
  if ((Query "vm/qeval" "$Hearth.StopActive(`"$k`")") -notlike "(true*") { Stop-Here "Stop '$k' is not open on mainnet." }
}
$bal = Get-Gnot
Write-Host "`nMAINNET crawl plan" -ForegroundColor Cyan
Write-Host "  Title:     $Title"
Write-Host "  Route:     $Stops"
Write-Host "  Pool:      $Total GNOT from the deployer ($bal GNOT now), $Each GNOT to each finisher (up to $([math]::Floor($Total / $Each)) people)"
Write-Host "  Fees:      about 0.1 GNOT for the two transactions"
Write-Host "  Undo:      the owner can stop rewards any time and take back what is left (CloseRewards)."
if ($bal -lt $Total + 0.5) { Stop-Here "Not enough GNOT for this pool plus fees." }
if ((Read-Host "`nType YES to create and fund it") -cne "YES") { Write-Host "Cancelled. Nothing was sent."; exit 0 }

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

$before = Next-Id
Write-Host "creating the crawl ..." -ForegroundColor Cyan
$a = "maketx call -pkgpath $Hearth -func CreateCrawl -gas-fee 60000ugnot -gas-wanted 60000000 -args $(Q $Title) -args $(Q $Stops) -args false -args `"`""
if ((Invoke-Gnokey $a) -ne 0) { Stop-Here "Creating the crawl FAILED. Nothing was put in the pool. Tell Claude." }
for ($i = 0; $i -lt 20 -and (Next-Id) -le $before; $i++) { Start-Sleep -Seconds 3 }
$id = Next-Id
if ($id -le $before) { Stop-Here "Could not see the new crawl yet. Nothing was put in the pool. Tell Claude." }
$owner = Query "vm/qeval" "$Hearth.getCrawl(`"$id`").Owner"
if ($owner -notlike "*$Me*") { Stop-Here "Crawl #$id is not ours (someone made one at the same moment). Nothing was put in the pool. Tell Claude." }

Write-Host "funding crawl #$id with $Total GNOT ..." -ForegroundColor Cyan
$f = "maketx call -pkgpath $Hearth -func FundCrawl -gas-fee 40000ugnot -gas-wanted 40000000 -send ${pool}ugnot -args $(Q "$id") -args $per"
if ((Invoke-Gnokey $f) -ne 0) { Stop-Here "Funding FAILED (the crawl exists but has no reward yet). Tell Claude." }
$script:pw = $null
Write-Host "`nDone. Crawl #$id pays $Each GNOT to each finisher. Deployer now has $(Get-Gnot) GNOT." -ForegroundColor Green
Write-Host "Share: https://wanderhat.vercel.app/crawls/$id" -ForegroundColor Green
Write-Host "Tell Claude 'crawl funded'." -ForegroundColor Green
