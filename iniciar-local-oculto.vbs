Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

rootDir = "C:\SIMULACION-2027-casa\SIMULACION-2027"
nodeExe = "C:\SIMULACION-2027-casa\tools\node\node.exe"

If Not fso.FileExists(nodeExe) Then
  nodeExe = "node"
End If

scriptPath = fso.BuildPath(rootDir, "scripts\dev-local.mjs")
cmd = """" & nodeExe & """ """ & scriptPath & """ --auto-restart"

shell.CurrentDirectory = rootDir
shell.Run cmd, 0, False
