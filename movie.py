"""NTU 1231 • Python standard library only."""
import os,sys,shutil,subprocess as sp,json,platform,re,argparse,datetime
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
a=argparse.ArgumentParser()
for flag in ['check','portrait','sample','hd']:
    a.add_argument('--'+flag,action='store_true')
p=a.parse_args()
def run(*args):
    return sp.run(args,check=True,stdout=sp.PIPE,encoding='utf8',errors='replace').stdout
def probe(f):
    return json.loads(run('ffprobe','-v','error','-show_streams','-of','json',f))['streams']
print(platform.system(),sys.version.split()[0],round(shutil.disk_usage('.').free/2**30,1),'GB free')
if sys.version_info<(3,9):sys.exit('Python 3.9+ required')
for t in ['ffmpeg','ffprobe']:
    if not shutil.which(t):sys.exit('Missing: '+t+' / see README.md')
    print(run(t,'-version').splitlines()[0][:75])
for opt,items in [('-filters',['subtitles','xfade','amix']),('-encoders',['libx264','aac'])]:
    details=run('ffmpeg','-hide_banner',opt)
    for item in items:
        if item not in details:sys.exit('Missing '+item+' / install full FFmpeg with libass')
for f in ['voice.txt','lesson.srt','bed.wav','sample.wav','line.png','WSJE046.png']:
    if not Path(f).is_file():sys.exit('Missing '+f)
if p.check:
    if os.name=='nt':
        try: sp.run(['powershell.exe','-NoProfile','-File','./check.ps1'],check=True)
        except sp.CalledProcessError: print('WARNING: Check Chinese font and voice manually. Try --sample.')
    print('Tools and assets OK')
    sys.exit(0)
voice='sample.wav'
if not p.sample:
    try:
        if os.name=='nt':
            print(run('powershell.exe','-NoProfile','-File','./speak.ps1'))
            voice='voice.wav'
        elif sys.platform=='darwin':
            run('say','-v','Tingting','-f','voice.txt','-o','voice.aiff')
            voice='voice.aiff'
    except (OSError,sp.CalledProcessError):pass
if voice=='sample.wav' and not p.sample and Path('voice.txt').read_text(encoding='utf-8-sig').strip()!='先看線稿裡的五瓣花紋。再看看這顆化石，你找到花紋了嗎？':
    sys.exit('Custom text requires a Chinese system voice')
print('Narration:',voice)
if float(probe(voice)[0]['duration'])>7.95:sys.exit('請縮短口白，避免超過 8 秒')
w,h=(1920,1080) if p.hd else (1280,720)
if p.portrait:w,h=h,w
font='PingFang TC' if sys.platform=='darwin' else 'Microsoft JhengHei'
cmd=['ffmpeg','-v','error','-n','-filter_complex_threads','2']
fg=''
for i,f in enumerate(['line.png','WSJE046.png']):
    cmd+=['-loop','1','-framerate','24','-t','4.25','-i',f]
    s=int(min(w*.81,h*.62))//2*2
    fg+=f"color=c=0x102b3a:s={w}x{h}:d=4.25:r=24[bg{i}];[{i}:v]scale={s}:{s}:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba[obj{i}];[bg{i}][obj{i}]overlay=(W-w)/2+{1-2*i}*12*cos(t*PI/4):(H-h)/2-H*0.08:shortest=1,format=yuv444p[v{i}];"
fg+=f"[v0][v1]xfade=transition=fade:duration=0.5:offset=3.75,subtitles=lesson.srt:force_style='FontName={font},FontSize={9 if p.portrait else 14},Outline=1,MarginV=18',format=yuv420p[v];"
fg+="[2:a]aresample=44100,adelay=120:all=1,apad,atrim=duration=8[t];[3:a]volume=0.18,afade=t=out:st=7:d=1[m];[t][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94[a]"
out=('portrait_' if p.portrait else 'landscape_')+datetime.datetime.now().strftime('%Y%m%d_%H%M%S')+'.mp4'
sp.run(cmd+['-i',voice,'-i','bed.wav','-filter_complex',fg,'-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-threads','2','-crf','18','-c:a','aac','-movflags','+faststart',out],check=True)
v,b=probe(out)
if (v['width'],v['height'],v['codec_name'],b['codec_name'])!=(w,h,'h264','aac') or any(abs(float(x['duration'])-8)>.08 for x in [v,b]):sys.exit('Format or duration mismatch')
log=sp.run(['ffmpeg','-xerror','-i',out,'-vf','blackdetect=d=0.3','-af','volumedetect','-f','null','-'],stderr=sp.PIPE,check=True).stderr.decode(errors='ignore')
peak=re.search(r'max_volume: ([-.\d]+)',log)
if 'black_start:' in log or not peak or float(peak[1])<-50:sys.exit('Black frame or quiet audio')
print('PASS',w,h,peak[0],Path(out).resolve())

