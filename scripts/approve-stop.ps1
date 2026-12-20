# Approve one proposed stop on mainnet. Copy the deployer password first (Ctrl+C), then run:
#   scripts\approve-stop.ps1 bellcote
# The password is read from the clipboard, never shown or saved, and the clipboard is cleared after.
param([Parameter(Mandatory = $true)][ValidatePattern('^[a-z0-9-]+$')][string]$Key)
$Hearth  = "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
if (-not (Test-Path "$GnoHome\data")) { $GnoHome = Join-Path $env:APPDATA "gno" }
$pw = [string](Get-Clipboard -Raw)
$pw = $pw.Trim()
if ($pw -match '^gnokey password[^:]*:\s*(.+)$') { $pw = $Matches[1].Trim() }   # whole line copied from the secrets file: keep only the password
if (-not $pw) { Write-Host "Nothing is copied. Copy only the password in Notepad (Ctrl+C), then run this again." -ForegroundColor Yellow; exit 1 }
if ($pw -match "[\r\n]") { $pw = $null; Write-Host "You copied more than one line. Copy only the password, then run this again." -ForegroundColor Yellow; exit 1 }
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "C:\Users\USER\go\bin\gnokey.exe"
$psi.Arguments = "maketx call -pkgpath $Hearth -func ApproveStop -args $Key -gas-fee 15000ugnot -gas-wanted 15000000 -home `"$GnoHome`" -broadcast -chainid gnoland-1 -remote https://rpc.gno.land:443 -insecure-password-stdin wanderhat-deployer"
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$p = [Diagnostics.Process]::Start($psi)
$p.StandardInput.Write($pw + "`n"); $p.StandardInput.Close(); $p.WaitForExit()   # bare \n: gnokey would read \r as part of the password
$pw = $null
if ($p.ExitCode -eq 0) { Set-Clipboard -Value " "; Write-Host "DONE: $Key is approved." -ForegroundColor Green }
else { Write-Host "FAILED. If it says invalid password, copy the password again and re-run. Otherwise tell Claude." -ForegroundColor Red; exit 1 }
