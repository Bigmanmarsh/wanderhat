# Adds 6 new stops and the gnome NFT realm to Wanderhat v1 on onyx-1, with the wanderhat-deployer key:
#   1. deploys each stop's checker realm (skips any already on chain)
#   2. proposes the stop on the Hearth and approves it (skips any already open)
# Asks for the key password once (it is never saved or shown).
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\add-stops.ps1

$ErrorActionPreference = "Stop"
$env:Path = "C:\Users\USER\sdk\go\bin;C:\Users\USER\go\bin;" + $env:Path
$Repo   = Split-Path -Parent $PSScriptRoot
$Remote = "https://rpc.onyx.testnets.gno.land:443"
$Me     = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth = "gno.land/r/$Me/wanderhat/v1"
$Stage  = Join-Path $env:TEMP "wanderhat-stops"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }

# key, name, app, item, category, how (how: at most 90 characters)
$Stops = @(
  @("gnoel",      "Gnoel advent calendar", "gno.land/r/g1f4k94fjje9tpeekkrnyv2qc7stwxdqp9vcfjg8/advent/v1", "spellscroll", "puzzles",   "Open a door on the Gnoel advent calendar and send a sealed guess"),
  @("undercroft", "Undercroft",            "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft", "cellarkey",   "adventure", "Climb down the hatch into the Undercroft dungeon"),
  @("brinewar",   "Brinewar",              "gno.land/r/g1h4uze80ughjth8g3pv9dqmempg9j29zzktvql4/brinewar/v8", "anchorpin",  "games",     "Enlist as a captain: open or join a Brinewar sea battle"),
  @("tengen",     "Tengen Go",             "gno.land/r/g16v9vvxxrazds3h2sv54j4fpc6z5jjxzvd8ysdl/tengen/v3",  "tilecharm",   "games",     "Play a game of Go on Tengen"),
  @("liarsdice",  "Liar's Dice",           "gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice",  "dicepouch",   "games",     "Finish a game of Liar's Dice at the Gnome Tavern"),
  @("wugnot",     "Wrapped GNOT",          "gno.land/r/gnoland/wugnot",                                       "silvercoin",  "money",     "Wrap a little GNOT into wugnot, the token Gno apps trade")
)

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex"
  $d = $r.result.response.ResponseBase.Data
  if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
}
# Since about 7 Dec 10:10 UTC the public RPC cannot see newly added packages
# (they exist: calls to them succeed), so also ask the indexer whether a
# successful add_package for this path happened.
function Test-OnChain($p) {
  if ([bool](Query "vm/qfile" $p)) { return $true }
  $q = '{ getTransactions(where:{success:{eq:true}, messages:{typeUrl:{eq:"add_package"}, value:{MsgAddPackage:{package:{path:{eq:"' + $p + '"}}}}}}){ hash } }'
  $body = @{ query = $q } | ConvertTo-Json -Compress
  try {
    $r = Invoke-RestMethod -Method Post -Uri "https://indexer.onyx.testnets.gno.land/graphql/query" -ContentType "application/json" -Body $body
    $t = $r.data.getTransactions
    return ($null -ne $t) -and (@($t).Count -gt 0)
  } catch { return $false }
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

foreach ($s in $Stops) {
  $key = $s[0]
  $checker = "gno.land/r/$Me/wanderhat/stops/$key/v1"

  if (Test-OnChain $checker) {
    Write-Host "checker already on chain: $key" -ForegroundColor DarkGray
  } else {
    $dst = Join-Path $Stage $key
    if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
    New-Item -ItemType Directory -Force $dst | Out-Null
    Get-ChildItem (Join-Path $Repo "gno\r\stops\$key") -File | Where-Object { $_.Name -notlike "*_test.gno" } | Copy-Item -Destination $dst
    Write-Host "deploying checker $key ..." -ForegroundColor Cyan
    $code = Invoke-Gnokey "maketx addpkg -pkgdir `"$dst`" -pkgpath $checker -gas-fee 200000ugnot -gas-wanted 200000000 -max-deposit 20000000ugnot"
    if ($code -ne 0) { Write-Host "FAILED deploying $key. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
    for ($i = 0; $i -lt 30 -and -not (Test-OnChain $checker); $i++) { Start-Sleep -Seconds 5 }
    if (-not (Test-OnChain $checker)) { Write-Host "Not visible after 150 s: $checker. Tell Claude." -ForegroundColor Red; exit 1 }
  }

  if (Test-StopOpen $key) { Write-Host "stop already open: $key" -ForegroundColor DarkGray; continue }
  $known = (Query "vm/qeval" "$Hearth.StopChecker(`"$key`")") -notlike '*"" string*'
  if (-not $known) {
    Write-Host "proposing stop $key ..." -ForegroundColor Cyan
    $a = "maketx call -pkgpath $Hearth -func ProposeStop -gas-fee 1000000ugnot -gas-wanted 60000000 " +
      "-args $(Q $key) -args $(Q $s[1]) -args $(Q $s[2]) -args $(Q $checker) -args $(Q $s[3]) -args $(Q $s[4]) -args $(Q $s[5])"
    if ((Invoke-Gnokey $a) -ne 0) { Write-Host "FAILED proposing $key. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
    Start-Sleep -Seconds 6
  }
  Write-Host "approving stop $key ..." -ForegroundColor Cyan
  $a = "maketx call -pkgpath $Hearth -func ApproveStop -gas-fee 1000000ugnot -gas-wanted 60000000 -args $(Q $key)"
  if ((Invoke-Gnokey $a) -ne 0) { Write-Host "FAILED approving $key. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
  Write-Host "open: $key" -ForegroundColor Green
}

# The soulbound gnome NFT realm (standard GRC721).
$nft = "gno.land/r/$Me/wanderhat/nft/v1"
if (Test-OnChain $nft) {
  Write-Host "NFT realm already on chain" -ForegroundColor DarkGray
} else {
  $dst = Join-Path $Stage "nft"
  if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
  New-Item -ItemType Directory -Force $dst | Out-Null
  Get-ChildItem (Join-Path $Repo "gno\r\nft") -File | Where-Object { $_.Name -notlike "*_test.gno" } | Copy-Item -Destination $dst
  Write-Host "deploying the gnome NFT realm ..." -ForegroundColor Cyan
  $code = Invoke-Gnokey "maketx addpkg -pkgdir `"$dst`" -pkgpath $nft -gas-fee 300000ugnot -gas-wanted 300000000 -max-deposit 40000000ugnot"
  if ($code -ne 0) { Write-Host "FAILED deploying the NFT realm. Copy the error above to Claude." -ForegroundColor Red; exit 1 }
  Write-Host "live: $nft" -ForegroundColor Green
}

$script:pw = $null
Write-Host "`nAll done. Tell Claude 'stops added'." -ForegroundColor Green
