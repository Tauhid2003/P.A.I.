Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\Asus\Documents\antigravity\jolly-bohr"
WshShell.Run "npx electron .", 0, False
