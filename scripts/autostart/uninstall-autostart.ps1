#Requires -Version 5.1
$ErrorActionPreference = 'SilentlyContinue'

Unregister-ScheduledTask -TaskName 'Ruang Server' -Confirm:$false | Out-Null

if (Get-ScheduledTask -TaskName 'Ruang Server' -ErrorAction SilentlyContinue) {
    throw "Failed to remove the 'Ruang Server' scheduled task."
}

Write-Host "Autostart disabled: 'Ruang Server' scheduled task removed."
Write-Host "The currently running server is still running; stop it with:"
Write-Host "  taskkill /PID <ProcessId> /F"
