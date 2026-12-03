#Requires -Version 5.1
# Hidden launcher for the Ruang server scheduled task.
# Uses Start-Process -WindowStyle Hidden so no console appears at logon.
$ErrorActionPreference = 'Stop'

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$repo = Resolve-Path (Join-Path $here '..\..')

# Ensure Node.js and the Hermes CLI are on PATH for the scheduled task.
$env:PATH = (Join-Path $env:ProgramFiles 'nodejs') + ';' + (Join-Path $env:LOCALAPPDATA 'hermes\bin') + ';' + $env:PATH

$logs = Join-Path $repo 'logs'
if (-not (Test-Path $logs)) {
    New-Item -ItemType Directory -Path $logs | Out-Null
}

$autostartLog = Join-Path $logs 'autostart.log'

# Idempotent: if Ruang is already healthy, do not start a second instance.
# curl.exe avoids the Invoke-WebRequest proxy-auto-detect hang under Task Scheduler.
& curl.exe -sf --max-time 3 http://127.0.0.1:3001/api/health > $null 2>&1
$healthy = ($LASTEXITCODE -eq 0)

if ($healthy) {
    "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') Ruang already running on port 3001, skipped." | Add-Content -Path $autostartLog
    exit 0
}

"$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') Starting Ruang..." | Add-Content -Path $autostartLog

$node = Join-Path $env:ProgramFiles 'nodejs\node.exe'
$ruang = Join-Path $repo 'bin\ruang.js'

Start-Process `
    -FilePath $node `
    -ArgumentList $ruang `
    -WorkingDirectory $repo `
    -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logs 'ruang-server.log') `
    -RedirectStandardError (Join-Path $logs 'ruang-server.err.log')
