# Registra il demone CLINCK come attività pianificata di Windows (avvio all accesso, riavvio automatico).
# NON ESEGUIRE finché Andrea non lo decide (docs/RICHIESTE_AD_ANDREA.md). Non tocca l attività FiveStackDaemon.
# Non usa Claude: esegue solo `python -m clinck.daemon` (bot Telegram + pubblicazione agli orari del piano).
# Uso (da social\):  powershell -ExecutionPolicy Bypass -File install_daemon.ps1
# Rimozione:         powershell -ExecutionPolicy Bypass -File install_daemon.ps1 -Remove
param([switch]$Remove)

$TaskName = "ClinckDaemon"
if ($Remove) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "Attività '$TaskName' rimossa."
    return
}

$Project = $PSScriptRoot
$Python = (Get-Command pythonw.exe -ErrorAction Stop).Source   # pythonw = nessuna finestra
$Action = New-ScheduledTaskAction -Execute $Python -Argument "-X utf8 -m clinck.daemon" -WorkingDirectory $Project
$Trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
    -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit (New-TimeSpan -Seconds 0) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings `
    -Description "Clinck: bot Telegram in chat privata + pubblicazione programmata (locale, senza Claude)" -Force | Out-Null
Write-Host "Attività '$TaskName' creata: parte all'accesso a Windows. Per avviarla subito:  Start-ScheduledTask -TaskName $TaskName"
Write-Host "Log: $Project\data\logs\daemon.log"
