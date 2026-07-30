Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "powershell -WindowStyle Hidden -Command ""Start-Process -FilePath 'C:\Users\Asus\Documents\antigravity\jolly-bohr\node_modules\electron\dist\electron.exe' -ArgumentList '.' -WorkingDirectory 'C:\Users\Asus\Documents\antigravity\jolly-bohr'""", 0, False
