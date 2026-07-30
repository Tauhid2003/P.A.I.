Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
WshShell.Run """C:\Users\Asus\Documents\antigravity\jolly-bohr\node_modules\electron\dist\electron.exe"" .", 1, False
