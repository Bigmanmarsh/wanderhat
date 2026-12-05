# Plays the second seat in a Taproom round with the team wallet wanderhat-relay1,
# so a player can finish the Taproom stop. Asks for the key password once.
# Flow: fund relay1 from the deployer -> relay1 starts a round and joins ->
# waits for the commit window -> reveals -> waits for the reveal window -> settles.

$ErrorActionPreference = "Stop"
$Remote  = "https://rpc.onyx.testnets.gno.land:443"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
$Gnokey  = "C:\Users\USER\go\bin\gnokey.exe"
$Tap     = "gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2"
$Relay   = "g147cw8r87qd9cpd88xlyhcpfe3pgf2sne93efkt"
$Window  = 300   # seconds for each of the commit and reveal windows

function Get-Query($path, $data) {
  $hex = -join ([Text.Encoding]::UTF8.GetBytes($data) | ForEach-Object { $_.ToString("x2") })
  $r = Invoke-RestMethod "$Remote/abci_query?path=%22$path%22&data=0x$hex"
  $b = $r.result.response.ResponseBase
  if ($b.Error) { throw "query failed: $($b.Log)" }
  return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b.Data))
}
function Get-EvalString($expr) {
  $raw = Get-Query "vm/qeval" "$Tap.$expr"
  if ($raw -notmatch '^\((".*") string\)') { throw "unexpected: $raw" }
  return ($Matches[1] | ConvertFrom-Json)
}
function Invoke-Key($argText) {
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $Gnokey
  $psi.Arguments = "$argText -home `"$GnoHome`" -broadcast -chainid onyx-1 -remote $Remote -insecure-password-stdin"
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $p = [System.Diagnostics.Process]::Start($psi)
  $p.StandardInput.Write($script:pw + "`n"); $p.StandardInput.Close(); $p.WaitForExit()
  if ($p.ExitCode -ne 0) { throw "gnokey failed: $argText" }
}
function Invoke-Tap($func, [string[]]$a, $send = "") {
  $argText = "maketx call -pkgpath $Tap -func $func " + (($a | ForEach-Object { "-args `"$_`"" }) -join " ")
  if ($send) { $argText += " -send $send" }
  Invoke-Key "$argText -gas-fee 100000ugnot -gas-wanted 60000000 wanderhat-relay1"
}
function Wait-Until($unix, $what) {
  while ($true) {
    $left = $unix - [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    if ($left -le 0) { break }
    Write-Host ("`r{0}: {1}:{2:d2} left   " -f $what, [math]::Floor($left / 60), ($left % 60)) -NoNewline
    Start-Sleep -Seconds 5
  }
  Write-Host ""
}

$sec = Read-Host "Password for the Wanderhat keys" -AsSecureString
$script:pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
# Finishes round 10: relay1 reveals (pick 15 + its salt from the earlier run), then settles.
$id = 10
$round = (Get-EvalString "RoundJSON($id)") | ConvertFrom-Json
Write-Host "revealing relay1's pick in round #$id..." -ForegroundColor Cyan
Invoke-Tap "Reveal" @("$id", "15", "3bf0049fb61c52f8d664a96ee2416583")
Write-Host ">>> Make sure you pressed 'Reveal my pick' on the site too. <<<" -ForegroundColor Yellow
Wait-Until ($round.revealEnd + 20) "reveal window"
Write-Host "settling..." -ForegroundColor Cyan
Invoke-Tap "Settle" @("$id")
$script:pw = $null
Write-Host "`nRound #$id settled. Now press Visit on the Taproom row." -ForegroundColor Green
