from pathlib import Path
import numpy as np
import json,subprocess,sys
from PIL import Image

here=Path(__file__).resolve().parent
out=here.parents[1]/'outputs'/'Trantor-Renewal'
def run(*args):
    return subprocess.run(args,stdout=subprocess.PIPE,check=True).stdout
types={'Return-60fps':(1920,1080,60,2700),'36s':(1600,900,30,1080),'1440p':(2560,1440,30,5400),'2160p60':(3840,2160,60,10800)}
def check(name):
    w,h,fps,count=types[name]
    source=out/('Trantor-'+name+'.mp4')
    data=json.loads(run('ffprobe','-v','error','-of','json','-show_streams','-show_format',str(source)))
    assert len(data['streams'])==1
    v=data['streams'][0]
    print(name,{key:v.get(key) for key in ('codec_name','profile','level','width','height','color_range','color_space','avg_frame_rate','duration','nb_frames')},flush=True)
    assert v['codec_name']=='h264' and v['width']==w and v['height']==h and v['pix_fmt']=='yuv420p'
    assert v['avg_frame_rate']==str(fps)+'/1' and int(v['nb_frames'])==count and abs(float(v['duration'])-count/fps)<.0001
    assert v['color_space']=='bt709' and v['color_range']=='tv' and v['color_transfer']=='bt709'
    pts=run('ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',str(source))
    stamps=np.array([float(s.split(b',')[0]) for s in pts.splitlines()])
    # B frames are muxed in decoding order. PTS is checked in presentation
    # order, and monotonic DTS is checked independently.
    decode=run('ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=dts_time','-of','csv=p=0',str(source))
    dts=np.array([float(s.split(b',')[0]) for s in decode.splitlines()])
    assert len(dts)==count and (np.diff(dts)>0).all()
    timing=float(abs(np.sort(stamps)-np.arange(count)/fps).max())
    print('max pts error', timing,'seconds',flush=True)
    assert timing<.000001
    if name=='36s': return
    images=['01-Crown','02-Rift','03-Relight','04-Reborn','05-Joining']
    def extract(ts,space):
        rgb=run('ffmpeg','-hide_banner','-loglevel','error','-ss',str(ts),'-i',str(source),'-frames:v','1','-an','-vf','scale=in_color_matrix='+space+':out_range=full:flags=bicubic+accurate_rnd,format=rgb24','-f','rawvideo','pipe:1')
        return Image.frombytes('RGB',(w,h),rgb)
    for j,t in enumerate([.40,109,119.5,129,145]):
        clip_t=t-104 if name=='Return-60fps' else t
        if not 0<=clip_t<count/fps:continue
        path=out/(images[j]+'.png') if w!=3840 else here/('t'+str(t)+'.png')
        ref=Image.open(path).convert("RGB")
        if ref.size!=(w,h): ref=ref.resize((w,h),Image.Resampling.LANCZOS)
        def metric(rgb):
            a=np.asarray(ref.resize((512,288), Image.Resampling.BOX),dtype='int16')
            b=np.asarray(rgb.resize((512,288), Image.Resampling.BOX),dtype='int16')
            return np.abs(a-b).mean(axis=(0,1)).round(3).tolist()
        a=extract(clip_t,'bt709')
        print(t,'RGB MAD vs renderer at 512x288',metric(a),flush=True)
        assert max(metric(a))<6, 'Video frame differs from reference'
        a.resize((1024,576), Image.Resampling.LANCZOS).save(here/(name+'-check-'+str(j)+'.png'))
        if w==3840 and j==0:a.crop((1475,247,2140,700)).save(here/(name+'-close.png'))
for arg in sys.argv[1:]:check(arg)
