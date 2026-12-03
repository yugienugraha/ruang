#Requires -Version 5.1
param(
    [string]$RepoRoot = (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent)
)

$ErrorActionPreference = 'Stop'

$launcher = Join-Path $RepoRoot 'scripts\autostart\start-ruang.ps1'
if (-not (Test-Path $launcher)) {
    throw "Autostart launcher not found: $launcher"
}

$powershell = (Get-Command powershell.exe -CommandType Application -ErrorAction Stop).Source
$argument = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $launcher + '"'

$action = New-ScheduledTaskAction -Execute $powershell -Argument $argument
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -Hidden `
    -ExecutionTimeLimit (New-TimeSpan) `
    -MultipleInstances IgnoreNew

$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited
$task = New-ScheduledTask -Action $action -Trigger $trigger -Settings $settings -Principal $principal

Register-ScheduledTask -TaskName 'Ruang Server' -InputObject $task -Force | Out-Null

Write-Host "Autostart registered: 'Ruang Server' runs when $env:USERNAME logs on."
Write-Host "Start it now: schtasks /run /tn `"Ruang Server`""
