# Deploys Wanderhat to Gno.land MAINNET (gnoland-1) with the wanderhat-deployer key.
#   1. shows the deployer's GNOT balance (stops if there is none)
#   2. deploys every package in order: art, Hearth, NFT, stop checkers (skips any already on chain)
#   3. opens the stops whose apps are live on mainnet, and switches off any whose app is missing
#   4. opens the 21 harder quest tasks, then deploys perks v2 (levels 1 to 10)
# Safe to run again: finished steps are skipped.
# Asks for the key password once (never saved or shown).
# Run:  powershell -ExecutionPolicy Bypass -File C:\hack9\wanderhat\scripts\mainnet.ps1

# Add -WithPerks2 to also deploy perks v2 (its storage deposit is about 2.2 GNOT).
param([switch]$WithPerks2)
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
  @("gno\r\stops\hearthstitch","gno.land/r/$Me/wanderhat/stops/hearthstitch/v1",     200000000, 10000000),
  @("gno\r\quests",            "gno.land/r/$Me/wanderhat/quests/v1",                 400000000, 40000000),
  @("gno\r\stops\tictactoe",   "gno.land/r/$Me/wanderhat/stops/tictactoe/v1",        200000000, 20000000)
)
# Deployed last: it imports the quests realm, so it waits for GPAS to switch that on first.
$Perks2  = @("gno\r\perks2", "gno.land/r/$Me/wanderhat/perks/v2", 300000000, 20000000)
$Quests  = "gno.land/r/$Me/wanderhat/quests/v1"
# Harder tasks at each stop, all checked by the quests realm: key, name, item (same as the stop's), how (at most 90 characters)
$QuestStops = @(
  @("taproom-2",    "Taproom regular",     "tankard",    "Earn 30 Taproom points: 10 for each round you play, 30 for a win"),
  @("taproom-3",    "Taproom veteran",     "tankard",    "Earn 100 Taproom points"),
  @("taproom-4",    "Taproom every week",  "tankard",    "Play Taproom two weeks in a row"),
  @("seerhall-2",   "Seerhall regular",    "spellscroll","Forecast 3 different Seerhall questions"),
  @("seerhall-3",   "Seerhall settled",    "spellscroll","Have one of your forecasts scored when its question is settled"),
  @("seerhall-4",   "Seerhall sharp eye",  "spellscroll","Climb above a Seerhall rating of 0 by forecasting well"),
  @("someday-2",    "Someday regular",     "lantern",    "Seal 3 time capsules in Someday"),
  @("someday-3",    "Someday delivered",   "lantern",    "Have a capsule you sent opened by its reader"),
  @("someday-4",    "Someday reader",      "lantern",    "Open a time capsule someone sent you"),
  @("orgen-2",      "Orgen regular",       "compass",    "Vote in 3 Orgen rounds"),
  @("orgen-3",      "Orgen veteran",       "compass",    "Vote in 7 Orgen rounds"),
  @("orgen-4",      "Orgen forger",        "compass",    "Forge an encounter for the hero in Orgen"),
  @("rumble-2",     "Rumble winner",       "robotbuddy", "Win a Realm Rumble match with one of your bots"),
  @("rumble-3",     "Rumble regular",      "robotbuddy", "Play 10 Realm Rumble matches with your bots"),
  @("rumble-4",     "Rumble champion",     "robotbuddy", "Win 5 Realm Rumble matches"),
  @("undercroft-2", "Undercroft explorer", "cellarkey",  "Explore 3 rooms of the Undercroft"),
  @("undercroft-3", "Undercroft delver",   "cellarkey",  "Explore 6 rooms of the Undercroft"),
  @("undercroft-4", "Undercroft packrat",  "cellarkey",  "Carry 3 different things out of the Undercroft"),
  @("coblyn-2",     "Coblyn miner",        "hammer",     "Mine your first ore in Coblyn and collect it"),
  @("coblyn-3",     "Coblyn season",       "hammer",     "See your Coblyn mining season through to its end"),
  @("wugnot-2",     "Wugnot holder",       "silvercoin", "Hold 1 whole GNOT as wugnot"),
  # These three are checked by the tic-tac-toe stop's own checker, not the quests realm.
  @("tictactoe-2",  "Tic-tac-toe regular", "tilecharm",  "Finish 3 games against the on-chain AI"),
  @("tictactoe-3",  "Tic-tac-toe stalemate","tilecharm", "Hold the on-chain AI to a draw (or beat it)"),
  @("tictactoe-4",  "Tic-tac-toe champion","tilecharm",  "Beat the on-chain AI")
)
$CheckerOf = @{ "tictactoe" = "gno.land/r/$Me/wanderhat/stops/tictactoe/v1" }
# The app each quest stop belongs to (for the stop's "app" field).
$QuestApp = @{
  "taproom" = "gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2"; "seerhall" = "gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall"
  "someday" = "gno.land/r/g15mhhh6zg05lnarruds46u690mpgjfxad0nlzah/someday";      "orgen" = "gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen"
  "rumble" = "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble";         "undercroft" = "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft"
  "coblyn" = "gno.land/r/nym-coblyn000/coblyn/miner/v2";                            "wugnot" = "gno.land/r/gnoland/wugnot"
  "tictactoe" = "gno.land/r/g1sxp3p0hkwr6kx8tl59qfx4chk0gs0vgqr79m4j/xorealm/v1/apps/tictactoe"
}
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
  @("rumble",     "Realm Rumble", "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble",          "gno.land/r/$Me/wanderhat/stops/rumble/v1",     "robotbuddy",  "games",       "Build a no-code bot in Realm Rumble and play one match with it"),
  @("tictactoe",  "Tic-tac-toe vs AI", "gno.land/r/g1sxp3p0hkwr6kx8tl59qfx4chk0gs0vgqr79m4j/xorealm/v1/apps/tictactoe", "gno.land/r/$Me/wanderhat/stops/tictactoe/v1", "tilecharm", "games", "Finish a game of tic-tac-toe against an AI that runs on chain")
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
  "tictactoe"    = "gno.land/r/g1sxp3p0hkwr6kx8tl59qfx4chk0gs0vgqr79m4j/xorealm/v1/apps/tictactoe"
}

function Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  for ($i = 0; $i -lt 30; $i++) {
    try {
      $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex" -TimeoutSec 30
      $d = $r.result.response.ResponseBase.Data
      if ($d) { return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($d)) } else { return "" }
    } catch { Write-Host "  mainnet busy, retrying..." -ForegroundColor DarkGray; Start-Sleep -Seconds 10 }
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
if ($start -lt 0.5) { Write-Host "No mainnet GNOT yet. Nothing to do; try again after it arrives." -ForegroundColor Yellow; exit 0 }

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

# --- 2a. quest stops (harder tasks) ---
# The Hearth only stores the checker's path here, so these can be opened before GPAS switches the quests realm on.
# Each costs about 0.04 GNOT in fees (propose + approve).
if (Test-OnChain $Quests) {
  Wait-Enabled $Hearth
  foreach ($s in $QuestStops) {
    $key, $name, $item, $how = $s
    $stopOf = $key.Split("-")[0]
    $chk = if ($CheckerOf.ContainsKey($stopOf)) { $CheckerOf[$stopOf] } else { $Quests }
    if (-not (Test-OnChain $chk)) { Write-Host "not opening $key : its checker is not deployed" -ForegroundColor Yellow; continue }
    # A stop checker's own harder stamps wait until GPAS has switched it on (its deposit is paid then, so that comes first).
    if ($chk -ne $Quests -and -not (Test-Enabled $chk)) { Write-Host "later: $key (run again once its checker is switched on)" -ForegroundColor DarkGray; continue }
    if ((Query "vm/qeval" "$Hearth.StopActive(`"$key`")") -like "(true*") { Write-Host "quest already open: $key" -ForegroundColor DarkGray; continue }
    # The base stop comes first: its harder stamps wait until it is open.
    $base = $key -replace '-\d+$', ''
    if ($chk -ne $Quests -and -not ((Query "vm/qeval" "$Hearth.StopActive(`"$base`")") -like "(true*")) { Write-Host "later: $key (after the $base stop opens)" -ForegroundColor DarkGray; continue }
    $known = (Query "vm/qeval" "$Hearth.StopChecker(`"$key`")") -notlike '*"" string*'
    if (-not $known) {
      Write-Host "proposing quest $key ..." -ForegroundColor Cyan
      $app = $QuestApp[$key.Split("-")[0]]
      $a = "maketx call -pkgpath $Hearth -func ProposeStop -gas-fee 25000ugnot -gas-wanted 25000000 " +
        "-args $(Q $key) -args $(Q $name) -args $(Q $app) -args $(Q $chk) -args $(Q $item) -args $(Q "quest") -args $(Q $how)"
      if ((Invoke-Gnokey $a) -ne 0) { Stop-Here "FAILED proposing $key. Copy the error above to Claude." }
      Start-Sleep -Seconds 6
    }
    Write-Host "approving quest $key ..." -ForegroundColor Cyan
    if ((Invoke-Gnokey "maketx call -pkgpath $Hearth -func ApproveStop -gas-fee 15000ugnot -gas-wanted 15000000 -args $(Q $key)") -ne 0) { Stop-Here "FAILED approving $key." }
    Write-Host "open: $key" -ForegroundColor Green
  }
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

# --- 3. perks v2 (levels 1 to 10): imports the quests realm, so it goes after GPAS has switched that on ---
$dir, $path, $gas, $dep = $Perks2
if (-not $WithPerks2) { Write-Host "skipping perks v2 (run with -WithPerks2 to deploy it)" -ForegroundColor DarkGray }
elseif (-not (Test-OnChain $path) -or ((Get-Gpas $path) -match '(?i)refused|rejected|failed')) {
  Wait-Enabled $Quests
  $dst = Join-Path $Stage ($dir -replace '\\', '_')
  if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
  New-Item -ItemType Directory -Force $dst | Out-Null
  Get-ChildItem (Join-Path $Repo $dir) -File | Where-Object { $_.Name -notlike "*_test.gno" } | Copy-Item -Destination $dst
  Write-Host "deploying $path ..." -ForegroundColor Cyan
  if ((Invoke-Gnokey "maketx addpkg -pkgdir `"$dst`" -pkgpath $path -gas-fee $([int64]($gas / 1000))ugnot -gas-wanted $gas -max-deposit ${dep}ugnot") -ne 0) { Stop-Here "FAILED on $path. Copy the error above to Claude." }
  Write-Host "sent: $path (GPAS switches it on in about an hour; nothing else waits for it)" -ForegroundColor Green
} else { Write-Host "already on chain: $path" -ForegroundColor DarkGray }

$script:pw = $null
$end = Get-Gnot
Write-Host "`nDone. Spent $([math]::Round($start - $end, 3)) GNOT, $end GNOT left." -ForegroundColor Green
Write-Host "Hearth on mainnet: https://gno.land/r/$Me/wanderhat/v1" -ForegroundColor Green
Write-Host "Tell Claude 'mainnet deployed'." -ForegroundColor Green
