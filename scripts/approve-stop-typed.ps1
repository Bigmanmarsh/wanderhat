# Approve one proposed stop on mainnet; gnokey asks for the deployer password (paste it, nothing shows, press Enter).
#   scripts\approve-stop-typed.ps1 day100
param([Parameter(Mandatory = $true)][ValidatePattern('^[a-z0-9-]+$')][string]$Key)
& "C:\Users\USER\go\bin\gnokey.exe" maketx call -pkgpath "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1" -func ApproveStop -args $Key -gas-fee 15000ugnot -gas-wanted 15000000 -home "C:\Users\USER\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\gno" -broadcast -chainid gnoland-1 -remote https://rpc.gno.land:443 wanderhat-deployer
if ($LASTEXITCODE -eq 0) { Write-Host "DONE: $Key is approved." -ForegroundColor Green } else { Write-Host "FAILED (nothing was sent). Tell Claude." -ForegroundColor Red }
