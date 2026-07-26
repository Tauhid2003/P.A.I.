$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')

# Clean up all previous shortcut variations from desktop
Get-ChildItem -Path $DesktopPath -Filter "*S.U.N.D.A.Y.*.lnk" | Remove-Item -Force -ErrorAction SilentlyContinue
Get-ChildItem -Path $DesktopPath -Filter "*P.A.I.*.lnk" | Remove-Item -Force -ErrorAction SilentlyContinue

# Create single clean S.U.N.D.A.Y. shortcut
$ShortcutPath = Join-Path -Path $DesktopPath -ChildPath "S.U.N.D.A.Y..lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "wscript.exe"
$Shortcut.Arguments = """C:\Users\Asus\Documents\antigravity\jolly-bohr\Launch_PAI.vbs"""
$Shortcut.WorkingDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
$Shortcut.IconLocation = "C:\Users\Asus\Documents\antigravity\jolly-bohr\assets\app_icon.ico,0"
$Shortcut.Description = "S.U.N.D.A.Y. Personal AI OS"
$Shortcut.Save()

Write-Host "Single Desktop shortcut created successfully at: $ShortcutPath"
