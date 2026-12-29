# 古沙錢海膽・動起來 ｜ 12/31 臺大工作坊

**課前目標**　在筆電做出一段 8 秒有中文旁白、雙語字幕和配樂的橫式影片。使用原書 P10 的反口面線稿，再轉到玩石家 WSJE046 曼氏星盾海膽標本。試著找出花瓣狀步帶，和穿透體殼的月孔比較。

[下載精簡 ZIP](https://github.com/lillianlee2003/dinoGame/archive/refs/heads/ntu-kit.zip) · 請解壓再操作，不必下載整個網站。

### 先裝一個助手
[Codex](https://openai.com/codex/) 或 [Google Antigravity](https://antigravity.google/)。請從官方網站安裝，在自己的帳號登入。助手可能有用量限制或付費選項。本練習使用免費的 Python、FFmpeg、系統語音或隨附旁白，無須 API 金鑰、Flow、Astra、獨顯或 CUDA。沒有助手也能直接執行下方指令。

### 貼給助手
> 請讀取 https://github.com/lillianlee2003/dinoGame/tree/ntu-kit 的 README.md，只下載 ntu-kit 分支 ZIP，解壓到新的 NTU1231 資料夾。先檢查 Python、FFmpeg、FFprobe、中文字型和中文語音，只補缺少的免費工具，安裝前說明來源。用 CPU 執行 movie.py --check，再執行 movie.py，若缺中文語音就用 --sample。請開啟 16:9 練習片，回報 PASS、完整路徑及需要我處理的問題。不要改系統安全設定、使用付費服務或上傳資料。

### Windows 10/11 手動操作
一般 64 位元筆電，RAM 目標 8 GB，建議 16 GB、可用磁碟 20 GB。首次安裝請連網。在解壓後含 movie.py 的資料夾點網址列，輸入 powershell 並按 Enter。先執行 python --version、ffmpeg -version、ffprobe -version。只安裝缺少項目，FFprobe 隨 FFmpeg 提供。
```powershell
winget install --id Python.Python.3.12 -e --source winget
winget install --id Gyan.FFmpeg -e --source winget
```
若沒有 winget，可從 [Python](https://www.python.org/downloads/windows/) 安裝並選 Add to PATH，及 [FFmpeg 官方下載頁](https://ffmpeg.org/download.html) 選 Windows 完整版，將解壓的 bin 加入使用者 PATH。重開終端機，回到資料夾。
```
python movie.py --check
python movie.py
```
Python 3.9 以上，只用標準函式庫，不用 pip。FFmpeg 需有 libass、libx264、AAC。出現 PASS 後播放 landscape_日期_時間.mp4，確認五瓣線稿完整、轉到標本、兩行字幕清楚且有聲音。自動檢查包含解碼、尺寸、音軌、時長、黑畫面及音量峰值，仍須自己聽語音及看字幕。

### 離線與改作
- 無中文語音或公司電腦限制腳本時，用 python movie.py --sample。請勿關閉安全設定。預設先用 Windows 中文語音合成 voice.txt，找不到時原稿可用隨附 sample.wav。自行改稿後請同步修改 lesson.srt，兩句分別在前後半段。先備份原稿，請用 UTF-8 儲存。
- line.png、WSJE046.png 為透明 PNG，保留原比例及孔洞。movie.py 的 overlay 控制移動，xfade 在 3.75 秒開始溶接半秒，bed.wav 音量乘 0.18，amix 混合旁白。更換素材請使用有權使用的檔案。隨附圖、語音與配樂供本工作坊練習，請保留來源。
- 課堂交 16:9。預設 1280×720，增加 --hd 輸出 1920×1080。另可用 python movie.py --portrait 產生 9:16。每次另存 MP4，voice.wav 是暫存。
- macOS 相容指引（尚未實機測試）有 Homebrew 時可用 brew install python ffmpeg-full，依 brew info ffmpeg-full 提示把 bin 加入 PATH，確認有 subtitles 濾鏡。用 python3 取代 python，使用 say 的 Tingting 或 --sample。若字幕呈方塊，請確認電腦有微軟正黑體或蘋方繁體。

