$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')

# Remove any old shortcut if exists
@("P.A.I. (S.U.N.D.A.Y.).lnk", "S.U.N.D.A.Y..lnk") | ForEach-Object {
    $OldPath = Join-Path -Path $DesktopPath -ChildPath $_
    if (Test-Path $OldPath) { Remove-Item -Force $OldPath }
}

# Target wscript.exe silently
$ShortcutPath = Join-Path -Path $DesktopPath -ChildPath "S.U.N.D.A.Y. AI OS.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "wscript.exe"
$Shortcut.Arguments = """C:\Users\Asus\Documents\antigravity\jolly-bohr\Launch_SUNDAY.vbs"""
$Shortcut.WorkingDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
$Shortcut.IconLocation = "C:\Users\Asus\Documents\antigravity\jolly-bohr\assets\app_icon.ico,0"
$Shortcut.Description = "S.U.N.D.A.Y. AI OS Desktop Application"
$Shortcut.Save()

Write-Host "Silent Desktop shortcut updated successfully at: $ShortcutPath"
