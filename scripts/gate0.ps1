# Gate 0: the deployer places one Hearthstitch stitch, then visits the
# Wanderhat checker, which reads that stitch on-chain and hatches a gnome.
# Asks for the key password once (never saved or shown).

$ErrorActionPreference = "Stop"
$Remote  = "https://rpc.onyx.testnets.gno.land:443"
$Me      = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
$Gnokey  = "C:\Users\USER\go\bin\gnokey.exe"

$Calls = @(
  @{ Pkg = "gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch"; Func = "Place"; Args = @("7", "7", "5") },
  @{ Pkg = "gno.land/r/$Me/wanderhat/stops/hearthstitch/v0";                Func = "Visit"; Args = @() }
)

$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$pw  = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

foreach ($c in $Calls) {
  Write-Host "calling $($c.Func) on $($c.Pkg) ..." -ForegroundColor Cyan
  $argText = ($c.Args | ForEach-Object { "-args $_" }) -join " "
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $Gnokey
  $psi.Arguments = "maketx call -pkgpath $($c.Pkg) -func $($c.Func) $argText " +
      "-gas-fee 100000ugnot -gas-wanted 80000000 -home `"$GnoHome`" " +
      "-broadcast -chainid onyx-1 -remote $Remote -insecure-password-stdin wanderhat-deployer"
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.Write($pw + "`n")
  $proc.StandardInput.Close()
  $proc.WaitForExit()
  if ($proc.ExitCode -ne 0) { Write-Host "FAILED on $($c.Func). Tell Claude." -ForegroundColor Red; exit 1 }
  Start-Sleep -Seconds 3
}
$pw = $null
Write-Host "`nAll done. Tell Claude 'gate 0 done'." -ForegroundColor Green
