param(
    [switch]$HookMode
)

$ErrorActionPreference = "Continue"

# Repo root is two levels above .agents\scripts
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$LogFile = Join-Path $RepoRoot ".agents\auto-sync.log"

function Write-Log {
    param([string]$Message)
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path $LogFile -Value "[$ts] $Message" -ErrorAction SilentlyContinue
}

# Use a named mutex to prevent concurrent git operations
$mutexName = "Global\EkvinConstructionAutoGitSync"
$mutex = New-Object System.Threading.Mutex($false, $mutexName)
$acquired = $false

try {
    $acquired = $mutex.WaitOne(15000)
    if (-not $acquired) {
        Write-Log "Skipped: another sync is already in progress."
        if ($HookMode) { Write-Output "{}" }
        exit 0
    }

    Push-Location $RepoRoot

    # Consume stdin in HookMode only when input is redirected so manual runs don't block
    if ($HookMode -and [Console]::IsInputRedirected) {
        try {
            $null = [Console]::In.ReadToEnd()
        } catch {}
    }

    $statusLines = @(git status --porcelain 2>$null | Where-Object { $_ -and $_.Trim() -ne "" })
    if ($statusLines.Count -eq 0) {
        if ($HookMode) { Write-Output "{}" }
        exit 0
    }

    # Build a concise commit message from changed file paths
    $changedFiles = @()
    foreach ($line in $statusLines) {
        if ($line.Length -gt 3) {
            $filePath = $line.Substring(3).Trim().Trim('"')
            $changedFiles += $filePath
        }
    }

    $previewCount = [Math]::Min(3, $changedFiles.Count)
    $preview = ($changedFiles[0..($previewCount - 1)]) -join ", "
    if ($changedFiles.Count -gt 3) {
        $extra = $changedFiles.Count - 3
        $preview = "$preview (+$extra more)"
    }
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $commitMsg = "Auto-sync: $preview ($timestamp)"

    git add -A *>> $LogFile
    git commit -m $commitMsg *>> $LogFile
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Commit failed with exit code $LASTEXITCODE"
        if ($HookMode) { Write-Output "{}" }
        exit 0
    }

    $branch = (git rev-parse --abbrev-ref HEAD 2>$null).Trim()
    if (-not $branch) { $branch = "main" }

    git push -u origin $branch *>> $LogFile
    if ($LASTEXITCODE -eq 0) {
        Write-Log "Pushed: $commitMsg"
    } else {
        Write-Log "Push failed (exit code $LASTEXITCODE) for: $commitMsg"
    }
}
catch {
    Write-Log "Error: $($_.Exception.Message)"
}
finally {
    if (Get-Location | Where-Object { $_.Path -eq $RepoRoot }) {
        Pop-Location -ErrorAction SilentlyContinue
    }
    if ($acquired) {
        $mutex.ReleaseMutex()
    }
    $mutex.Dispose()
}

if ($HookMode) {
    Write-Output "{}"
}
