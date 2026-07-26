$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')

# Remove any old shortcut if exists
@("P.A.I. (S.U.N.D.A.Y.).lnk", "S.U.N.D.A.Y..lnk", "S.U.N.D.A.Y. AI OS.lnk") | ForEach-Object {
    $OldPath = Join-Path -Path $DesktopPath -ChildPath $_
    if (Test-Path $OldPath) { Remove-Item -Force $OldPath }
}

# Target wscript.exe silently
$ShortcutPath = Join-Path -Path $DesktopPath -ChildPath "P.A.I. AI OS.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "wscript.exe"
$Shortcut.Arguments = """C:\Users\Asus\Documents\antigravity\jolly-bohr\Launch_PAI.vbs"""
$Shortcut.WorkingDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
$Shortcut.IconLocation = "C:\Users\Asus\Documents\antigravity\jolly-bohr\assets\app_icon.ico,0"
$Shortcut.Description = "P.A.I. - Personal Artificial Intelligence OS"
$Shortcut.Save()

Write-Host "Silent Desktop shortcut updated successfully at: $ShortcutPath"
