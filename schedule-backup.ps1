$ErrorActionPreference = "Stop"
$Node = (Get-Command node.exe).Source
$Backend = Join-Path $PSScriptRoot "backend"
$Action = New-ScheduledTaskAction -Execute $Node -WorkingDirectory $Backend -Argument "ops/backup-local.mjs backup"
$Trigger = New-ScheduledTaskTrigger -Daily -At 8pm
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable
Register-ScheduledTask -TaskName "NexoraCareLocalBackup" -Action $Action -Trigger $Trigger -Settings $Settings -Description "Back up NEXORA-CARE to its configured encrypted backup directory while the user is signed in."
