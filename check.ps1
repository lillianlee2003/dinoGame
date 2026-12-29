$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
Add-Type -AssemblyName System.Drawing
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices=@($v.GetInstalledVoices()|Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.Name -like 'zh-*'}|ForEach-Object {$_.VoiceInfo.Name})
$v.Dispose()
if($voices.Count){Write-Output ("Chinese voice: "+($voices -join ', '))}else{Write-Warning 'No Chinese voice. Run python movie.py --sample'}
if('Microsoft JhengHei' -notin (New-Object System.Drawing.Text.InstalledFontCollection).Families.Name -and ([System.Drawing.FontFamily]::new('Microsoft JhengHei')).Name -eq ''){Write-Warning 'Check Chinese font support'}
Write-Output ('Chinese font: '+[System.Drawing.FontFamily]::new('Microsoft JhengHei').Name)
Write-Output ('RAM (GiB): '+[Math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB,1))
