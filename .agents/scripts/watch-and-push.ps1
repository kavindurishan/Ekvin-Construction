# File watcher for manual edits outside Antigravity.
# Watches the repository folder and runs auto-commit-push.ps1 after a 3-second debounce.

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$SyncScript = Join-Path $PSScriptRoot "auto-commit-push.ps1"

Write-Host "Watching '$RepoRoot' for changes (auto-commit & push)..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $RepoRoot
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]::FileName -bor
                        [System.IO.NotifyFilters]::DirectoryName -bor
                        [System.IO.NotifyFilters]::LastWrite
$watcher.EnableRaisingEvents = $true

$script:pending = $false
$script:lastEventTime = Get-Date

$onChange = {
    param($sender, $e)
    $path = $e.FullPath
    # Ignore .git internals, node_modules, and sync log/lock files
    if ($path -match '\\\.git(\\|$)' -or $path -match '\\node_modules(\\|$)' -or $path -match 'auto-sync\.log$' -or $path -match '\.lock$') {
        return
    }
    $script:pending = $true
    $script:lastEventTime = Get-Date
}

$handlers = @(
    Register-ObjectEvent $watcher "Changed" -Action $onChange
    Register-ObjectEvent $watcher "Created" -Action $onChange
    Register-ObjectEvent $watcher "Deleted" -Action $onChange
    Register-ObjectEvent $watcher "Renamed" -Action $onChange
)

try {
    # Initial sync in case there are pending changes at startup
    & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript

    while ($true) {
        Start-Sleep -Milliseconds 500
        if ($script:pending) {
            $elapsed = ((Get-Date) - $script:lastEventTime).TotalSeconds
            if ($elapsed -ge 3) {
                $script:pending = $false
                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Changes detected -> committing and pushing..." -ForegroundColor Yellow
                & powershell -NoProfile -ExecutionPolicy Bypass -File $SyncScript
            }
        }
    }
}
finally {
    foreach ($h in $handlers) {
        Unregister-Event -SubscriptionId $h.SubscriptionId -ErrorAction SilentlyContinue
    }
    $watcher.Dispose()
}
