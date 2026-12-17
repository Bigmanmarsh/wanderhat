# Deploys Wanderhat to Gno.land MAINNET (gnoland-1) with the wanderhat-deployer key.
#   1. shows the deployer's GNOT balance (stops if there is none)
#   2. deploys every package in order: art, Hearth, NFT, stop checkers (skips any already on chain)
#   3. opens the stops whose apps are live on mainnet, and switches off any whose app is missing
# Safe to run again: finished steps are skipped.
# Asks for the key password once (never saved or shown).
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\mainnet.ps1

$ErrorActionPreference = "Stop"
$env:Path = "C:\Users\USER\sdk\go\bin;C:\Users\USER\go\bin;" + $env:Path
$Repo    = Split-Path -Parent $PSScriptRoot
$Remote  = "https://rpc.gno.land:443"
$ChainId = "gnoland-1"
$Indexer = "https://indexer.gno.land/graphql/query"
$Me      = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$Hearth  = "gno.land/r/$Me/wanderhat/v1"
$Stage   = Join-Path $env:TEMP "wanderhat-mainnet"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }

# Mainnet gas price is 1ugnot per 1000 gas, so the fee is gas-wanted / 1000.
# folder, on-chain path, gas-wanted, max storage deposit (ugnot; only what is used is charged)
$Pkgs = @(
  @("gno\p\gnomeart",          "gno.land/p/$Me/gnomeart/v0",                         600000000, 60000000),
  @("gno\r\wanderhat",         $Hearth,                                              600000000, 60000000),
  @("gno\r\nft",               "gno.land/r/$Me/wanderhat/nft/v1",                    300000000, 20000000),
  @("gno\r\perks",             "gno.land/r/$Me/wanderhat/perks/v1",                  300000000, 20000000),
  @("gno\r\stops\usernames",   "gno.land/r/$Me/wanderhat/stops/usernames/v1",        200000000, 10000000),
  @("gno\r\stops\taproom",     "gno.land/r/$Me/wanderhat/stops/taproom/v1",          200000000, 10000000),
  @("gno\r\stops\undercroft",  "gno.land/r/$Me/wanderhat/stops/undercroft/v1",       200000000, 10000000),
  @("gno\r\stops\wugnot2",     "gno.land/r/$Me/wanderhat/stops/wugnot/v2",           200000000, 10000000),
  @("gno\r\stops\seerhall",    "gno.land/r/$Me/wanderhat/stops/seerhall/v1",         200000000, 10000000),
  @("gno\r\stops\someday",     "gno.land/r/$Me/wanderhat/stops/someday/v1",          200000000, 10000000),
  @("gno\r\stops\coblyn",      "gno.land/r/$Me/wanderhat/stops/coblyn/v1",           200000000, 10000000),
  @("gno\r\stops\orgen",       "gno.land/r/$Me/wanderhat/stops/orgen/v1",            200000000, 10000000),
  @("gno\r\stops\lode",        "gno.land/r/$Me/wanderhat/stops/lode/v1",             200000000, 10000000),
  @("gno\r\stops\ironhearth",  "gno.land/r/$Me/wanderhat/stops/ironhearth/v1",       200000000, 10000000),
  @("gno\r\stops\apprentice",  "gno.land/r/$Me/wanderhat/stops/apprentice/v1",       200000000, 10000000),
  @("gno\r\stops\rumble",      "gno.land/r/$Me/wanderhat/stops/rumble/v1",           200000000, 10000000),
  @("gno\r\stops\hearthstitch","gno.land/r/$Me/wanderhat/stops/hearthstitch/v1",     200000000, 10000000)
)
# Stops the Hearth does not seed itself: key, name, app, checker, item, category, how (how: at most 90 characters)
$NewStops = @(
  @("undercroft", "Undercroft",   "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft",      "gno.land/r/$Me/wanderhat/stops/undercroft/v1", "cellarkey",   "adventure", "Climb down the hatch into the Undercroft dungeon"),
  @("wugnot",     "Wrapped GNOT", "gno.land/r/gnoland/wugnot",                                            "gno.land/r/$Me/wanderhat/stops/wugnot/v2",     "silvercoin",  "money",     "Wrap a little GNOT into wugnot, the token Gno apps trade"),
  @("seerhall",   "Seerhall",     "gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall",    "gno.land/r/$Me/wanderhat/stops/seerhall/v1",   "spellscroll", "forecasting", "Forecast one open question in the Seerhall"),
  @("someday",    "Someday",      "gno.land/r/g15mhhh6zg05lnarruds46u690mpgjfxad0nlzah/someday",       "gno.land/r/$Me/wanderhat/stops/someday/v1",    "lantern",     "letters",     "Seal a time capsule in Someday: a letter that unlocks later"),
  @("coblyn",     "Coblyn",       "gno.land/r/nym-coblyn000/coblyn/miner/v2",                          "gno.land/r/$Me/wanderhat/stops/coblyn/v1",     "hammer",      "games",       "Join the Coblyn mining season (a GPU mining game)"),
  @("orgen",      "Orgen",        "gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen",          "gno.land/r/$Me/wanderhat/stops/orgen/v1",      "compass",     "adventure",   "Cast one vote on the next move of Orgen, the hero everyone plays"),
  @("lode",       "Lantern & Lode","gno.land/r/g1uepjxe025jhquq7laee2qvnrp2kv2mp7uwc6ml/lode",          "gno.land/r/$Me/wanderhat/stops/lode/v1",       "lantern",     "puzzles",     "Guide your gnome out of the daily Lantern & Lode cave"),
  @("ironhearth", "Ironhearth Raid","gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5", "gno.land/r/$Me/wanderhat/stops/ironhearth/v1", "torch",       "games",       "Pick a class and enlist in the Ironhearth tavern raid"),
  @("apprentice", "Apprentice",   "gno.land/r/g1m7yapmpyz7qe6yvwpxjks4nfuhu7fx52s82787/apprentice/v0", "gno.land/r/$Me/wanderhat/stops/apprentice/v1", "spellscroll", "learning",    "Pass one lesson of Apprentice, the Gno course where the chain grades your homework"),
  @("rumble",     "Realm Rumble", "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble",          "gno.land/r/$Me/wanderhat/stops/rumble/v1",     "robotbuddy",  "games",       "Build a no-code bot in Realm Rumble and play one match with it")
)
# The app each checker imports: if it is not on mainnet the checker cannot deploy, so it is skipped.
$AppOf = @{
  "taproom"      = "gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2"
  "undercroft"   = "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft"
  "seerhall"     = "gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall"
  "someday"      = "gno.land/r/g15mhhh6zg05lnarruds46u690mpgjfxad0nlzah/someday"
  "coblyn"       = "gno.land/r/nym-coblyn000/coblyn/miner/v2"
  "orgen"        = "gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen"
  "lode"         = "gno.land/r/g1uepjxe025jhquq7laee2qvnrp2kv2mp7uwc6ml/lode"
  "ironhearth"   = "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5"
  "apprentice"   = "gno.land/r/g1m7yapmpyz7qe6yvwpxjks4nfuhu7fx52s82787/apprentice/v0"
  "rumble"       = "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble"
  "hearthstitch" = "gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch"
}

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  for ($i = 0; $i -lt 8; $i++) {
    try {
      $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex" -TimeoutSec 30
      $d = $r.result.response.ResponseBase.Data
      if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
    } catch { Write-Host "  mainnet busy, retrying..." -ForegroundColor DarkGray; Start-Sleep -Seconds 4 }
  }
  throw "mainnet RPC is not answering. Try again in a few minutes."
}
function Test-OnChain($p) {
  if ([bool](Query "vm/qfile" $p)) { return $true }
  $q = '{ getTransactions(where:{success:{eq:true}, messages:{typeUrl:{eq:"add_package"}, value:{MsgAddPackage:{package:{path:{eq:"' + $p + '"}}}}}}){ hash } }'
  $body = @{ query = $q } | ConvertTo-Json -Compress
  try {
    $t = (Invoke-RestMethod -Method Post -Uri $Indexer -ContentType "application/json" -Body $body -TimeoutSec 30).data.getTransactions
    return ($null -ne $t) -and (@($t).Count -gt 0)
  } catch { return $false }
}
function Get-Gnot {
  $raw = Query "bank/balances/$Me" ""
  if ($raw -match '(\d+)ugnot') { return [double]$Matches[1] / 1000000 } else { return 0 }
}
function Invoke-Gnokey($argLine) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = "C:\Users\USER\go\bin\gnokey.exe"
  $psi.Arguments = $argLine + " -home `"$GnoHome`" -broadcast -chainid $ChainId -remote $Remote -insecure-password-stdin wanderhat-deployer"
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.Write($script:pw + "`n")   # bare \n: gnokey would read \r as part of the password
  $proc.StandardInput.Close()
  $proc.WaitForExit()
  return $proc.ExitCode
}
# GPAS (gpas.gno.land) checks every new package and switches it on about an hour
# after it passes. Until then other packages cannot import it, so wait for it.
function Test-Enabled($p) { return [bool](Query "vm/qfile" $p) }
# The GPAS status line for a package ("passed, enabling at ...", "refused ...", or "" if unknown).
function Get-Gpas($p) {
  try {
    $h = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 20 -Uri "https://gpas.gno.land/?path=$p").Content -replace '<style>[\s\S]*?</style>', '' -replace '<[^>]+>', ' ' -replace '\s+', ' '
    if ($h -match [regex]::Escape($p) + ' (.{0,160}?) All packages') { return $Matches[1] }
  } catch { }
  return ""
}
function Wait-Enabled($p) {
  if (Test-Enabled $p) { return }
  Write-Host "waiting for GPAS to switch on $p (usually about an hour; leave this window open) ..." -ForegroundColor Yellow
  for ($i = 0; $i -lt 480; $i++) {
    if (Test-Enabled $p) { Write-Host "enabled: $p" -ForegroundColor Green; return }
    if ($i % 10 -eq 0) {
      $g = Get-Gpas $p
      if ($g) { Write-Host "  GPAS: $g" -ForegroundColor DarkGray }
      if ($g -match '(?i)refused|rejected|failed') { Stop-Here "GPAS did not pass $p. See https://gpas.gno.land/?path=$p and tell Claude." }
    }
    Start-Sleep -Seconds 30
  }
  Stop-Here "Still not switched on after 4 hours: $p. Tell Claude."
}
function Q($s) { return '"' + ($s -replace '"', '\"') + '"' }
function Stop-Here($msg) { $script:pw = $null; Write-Host $msg -ForegroundColor Red; exit 1 }

$start = Get-Gnot
Write-Host "Deployer $Me has $start GNOT on mainnet." -ForegroundColor Cyan
if ($start -lt 1) { Write-Host "No mainnet GNOT yet. Nothing to do; try again after it arrives." -ForegroundColor Yellow; exit 0 }

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

# --- 1. packages ---
foreach ($p in $Pkgs) {
  $dir, $path, $gas, $dep = $p
  $key = Split-Path $dir -Leaf
  if ($AppOf.ContainsKey($key) -and -not (Test-OnChain $AppOf[$key])) {
    Write-Host "skipping $key : its app is not on mainnet yet" -ForegroundColor Yellow; continue
  }
  # A package GPAS refused can be resubmitted by the same wallet at the same path.
  if ((Test-OnChain $path) -and -not ((Get-Gpas $path) -match '(?i)refused|rejected|failed')) { Write-Host "already on chain: $path" -ForegroundColor DarkGray; continue }
  # Everything imports the art package; everything after the Hearth imports the Hearth.
  if ($path -ne $Pkgs[0][1]) { Wait-Enabled $Pkgs[0][1] }
  if ($path -ne $Pkgs[0][1] -and $path -ne $Hearth) { Wait-Enabled $Hearth }

  # stage a copy without test files (tests use local stand-ins that do not exist on chain)
  $dst = Join-Path $Stage ($dir -replace '\\', '_')
  if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
  New-Item -ItemType Directory -Force $dst | Out-Null
  Get-ChildItem (Join-Path $Repo $dir) -File |
    Where-Object { $_.Name -notlike "*_test.gno" -and $_.Name -notlike "*_filetest.gno" } |
    Copy-Item -Destination $dst

  Write-Host "deploying $path ..." -ForegroundColor Cyan
  $fee = [int64]($gas / 1000)
  $code = Invoke-Gnokey "maketx addpkg -pkgdir `"$dst`" -pkgpath $path -gas-fee ${fee}ugnot -gas-wanted $gas -max-deposit ${dep}ugnot"
  if ($code -ne 0) { Stop-Here "FAILED on $path. Copy the error above to Claude." }
  for ($i = 0; $i -lt 30 -and -not (Test-OnChain $path); $i++) { Start-Sleep -Seconds 5 }
  if (-not (Test-OnChain $path)) { Write-Host "  (the indexer has not seen it yet; carrying on)" -ForegroundColor DarkGray }
  Write-Host "sent: $path   (balance now $(Get-Gnot) GNOT)" -ForegroundColor Green
}

# --- 2. stops ---
# The Hearth and every deployed checker must be switched on before stops can be opened.
Wait-Enabled $Hearth
foreach ($p in $Pkgs) { if ((Test-OnChain $p[1]) -and -not (Test-Enabled $p[1])) { Wait-Enabled $p[1] } }
# The Hearth seeds usernames, taproom and hearthstitch itself. Switch a seeded stop off if its checker is not deployed.
foreach ($key in @("taproom", "hearthstitch")) {
  $checker = "gno.land/r/$Me/wanderhat/stops/$key/v1"
  $active = (Query "vm/qeval" "$Hearth.StopActive(`"$key`")") -like "(true*"
  if ($active -and -not (Test-OnChain $checker)) {
    Write-Host "switching off $key (its app is not on mainnet yet) ..." -ForegroundColor Yellow
    if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func SetStopActive -gas-fee 60000ugnot -gas-wanted 60000000 -args $(Q $key) -args false") -ne 0) { Stop-Here "FAILED switching off $key." }
    Start-Sleep -Seconds 6
  }
  if (-not $active -and (Test-Enabled $checker)) {
    Write-Host "switching on $key (its checker is live) ..." -ForegroundColor Cyan
    if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func SetStopActive -gas-fee 60000ugnot -gas-wanted 60000000 -args $(Q $key) -args true") -ne 0) { Stop-Here "FAILED switching on $key." }
    Start-Sleep -Seconds 6
  }
}
foreach ($s in $NewStops) {
  $key, $name, $app, $checker, $item, $cat, $how = $s
  if (-not (Test-OnChain $checker)) { Write-Host "not opening $key : checker not deployed" -ForegroundColor Yellow; continue }
  if ((Query "vm/qeval" "$Hearth.StopActive(`"$key`")") -like "(true*") { Write-Host "stop already open: $key" -ForegroundColor DarkGray; continue }
  $known = (Query "vm/qeval" "$Hearth.StopChecker(`"$key`")") -notlike '*"" string*'
  if (-not $known) {
    Write-Host "proposing stop $key ..." -ForegroundColor Cyan
    $a = "maketx call -pkgpath $Hearth -func ProposeStop -gas-fee 60000ugnot -gas-wanted 60000000 " +
      "-args $(Q $key) -args $(Q $name) -args $(Q $app) -args $(Q $checker) -args $(Q $item) -args $(Q $cat) -args $(Q $how)"
    if ((Invoke-Gnokey $a) -ne 0) { Stop-Here "FAILED proposing $key. Copy the error above to Claude." }
    Start-Sleep -Seconds 6
  }
  Write-Host "approving stop $key ..." -ForegroundColor Cyan
  if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func ApproveStop -gas-fee 60000ugnot -gas-wanted 60000000 -args $(Q $key)") -ne 0) { Stop-Here "FAILED approving $key." }
  Write-Host "open: $key" -ForegroundColor Green
}

$script:pw = $null
$end = Get-Gnot
Write-Host "`nDone. Spent $([math]::Round($start - $end, 3)) GNOT, $end GNOT left." -ForegroundColor Green
Write-Host "Hearth on mainnet: https://gno.land/r/$Me/wanderhat/v1" -ForegroundColor Green
Write-Host "Tell Claude 'mainnet deployed'." -ForegroundColor Green
