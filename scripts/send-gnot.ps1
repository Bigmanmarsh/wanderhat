# Sends GNOT from the wanderhat-deployer wallet on mainnet. Shows the plan, asks YES, password with stars.
param([string]$To = "g1lyntavrjl4r0m909z62flgwk40vxvvq5tagcde", [int]$Gnot = 1)
$ErrorActionPreference = "Stop"
$GnoHome = "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno"
$Remote = "https://rpc.gno.land:443"; $ChainId = "gnoland-1"
$From = "g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6"
function Bal($a) { $r = Invoke-RestMethod "$Remote/abci_query?path=%22bank/balances/$a%22"; $s = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($r.result.response.ResponseBase.Data)); [double]($s -replace '[^0-9]','') / 1e6 }
Write-Host "Send $Gnot GNOT  from deployer $From ($(Bal $From) GNOT)"
Write-Host "                to $To ($(Bal $To) GNOT)"
Write-Host "Network fee: 0.002 GNOT"
if ((Read-Host "`nType YES to send") -cne "YES") { Write-Host "Cancelled. Nothing was sent."; exit 0 }
$sec = Read-Host "Password for wanderhat-deployer" -AsSecureString
$pw = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
$psi = New-Object Diagnostics.ProcessStartInfo
$psi.FileName = "C:\Users\USER\go\bin\gnokey.exe"
$psi.Arguments = "maketx send -to $To -send $($Gnot * 1000000)ugnot -gas-wanted 2000000 -gas-fee 2000ugnot -home `"$GnoHome`" -broadcast -chainid $ChainId -remote $Remote -insecure-password-stdin wanderhat-deployer"
$psi.RedirectStandardInput = $true; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.UseShellExecute = $false
$p = [Diagnostics.Process]::Start($psi); $p.StandardInput.Write($pw + "`n"); $p.StandardInput.Close()
$out = $p.StandardOutput.ReadToEnd() + $p.StandardError.ReadToEnd(); $p.WaitForExit(); $pw = $null
Write-Host $out
Write-Host "Now: deployer $(Bal $From) GNOT, Account 5 $(Bal $To) GNOT"
