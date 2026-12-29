$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$v=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
 $zh=$v.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.Name -like 'zh-*'} | Sort-Object {$_.VoiceInfo.Culture.Name -ne 'zh-TW'} | Select-Object -First 1
 if(!$zh){throw 'No Chinese voice'}
 $v.SelectVoice($zh.VoiceInfo.Name)
 $v.SetOutputToWaveFile("$PWD\voice.wav")
 $v.Speak((Get-Content -Raw -Encoding UTF8 voice.txt).Trim())
 Write-Output $zh.VoiceInfo.Name
} finally {$v.Dispose()}

