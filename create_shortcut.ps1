$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')

# Remove any old shortcut if exists
$OldShortcutPath = Join-Path -Path $DesktopPath -ChildPath "S.U.N.D.A.Y. AI OS.lnk"
if (Test-Path $OldShortcutPath) {
    Remove-Item -Force $OldShortcutPath
}

# Target wscript.exe silently
$ShortcutPath = Join-Path -Path $DesktopPath -ChildPath "S.U.N.D.A.Y..lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "wscript.exe"
$Shortcut.Arguments = """C:\Users\Asus\Documents\antigravity\jolly-bohr\Launch_SUNDAY.vbs"""
$Shortcut.WorkingDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
$Shortcut.IconLocation = "C:\Users\Asus\Documents\antigravity\jolly-bohr\assets\app_icon.ico,0"
$Shortcut.Description = "S.U.N.D.A.Y."
$Shortcut.Save()

Write-Host "Silent Desktop shortcut updated successfully at: $ShortcutPath"
