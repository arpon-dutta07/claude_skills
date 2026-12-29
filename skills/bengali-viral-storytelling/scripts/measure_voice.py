"""Voice measurements for one clean vocal wav. measure_voice.py take.wav [transcript with "[start-end] text" lines] -> prints the numbers, writes json next to the wav. Needs numpy and librosa."""
import sys, json, re, numpy as np, librosa, warnings; warnings.filterwarnings("ignore")
f = sys.argv[1]; y, sr = librosa.load(f, sr=16000, mono=True); hop = 320
rms = librosa.feature.rms(y=y, frame_length=640, hop_length=hop)[0]; db = 20*np.log10(rms+1e-7)
ref = np.percentile(db, 95); sp = db > ref-28                     # speech frames
def runs(m):
    d = np.diff(np.r_[0, m.astype(int), 0]); return list(zip(np.where(d==1)[0], np.where(d==-1)[0]))
for a,b in runs(~sp):                                              # close gaps under 140 ms
    if b-a < 7 and a>0 and b<len(sp): sp[a:b] = True
for a,b in runs(sp):
    if b-a < 5: sp[a:b] = False
f0, vf, _ = librosa.pyin(y, fmin=65, fmax=450, sr=sr, frame_length=1024, hop_length=hop, resolution=0.2)
n = min(len(f0), len(sp)); f0, db, sp = f0[:n], db[:n], sp[:n]; f0[~sp] = np.nan
med = np.nanmedian(f0); f0[(f0>med*2.1)|(f0<med*0.48)] = np.nan; st = 12*np.log2(f0/med)
t = lambda i: round(i*hop/sr, 2)
ph = runs(sp); gaps = [(t(b), round((c-b)*hop/sr,2)) for (a,b),(c,d) in zip(ph, ph[1:])]
g = np.array([x for _,x in gaps]) if gaps else np.array([0])
words = []; ak = 0
if len(sys.argv) > 2:
    for L in open(sys.argv[2], encoding="utf-8"):
        m = re.match(r"\[([\d.]+)-([\d.]+)\]\s*(.*)", L)
        if m:
            tx = m[3]; w = len(tx.split()); k = len(re.findall(r"(?<!\u09CD)[\u0985-\u09B9\u09DC-\u09DF\u09CE]", tx)); ak += k
            words.append((float(m[1]), float(m[2]), w, k))
W = sum(w[2] for w in words); T = t(ph[-1][1])-t(ph[0][0]); talk = sum(b-a for a,b in ph)*hop/sr
S = np.abs(librosa.stft(y, n_fft=1024, hop_length=hop))**2; fr = librosa.fft_frequencies(sr=sr, n_fft=1024)
sv = S[:, :n][:, sp[:S.shape[1]]].mean(1); band = lambda a,b: 10*np.log10(sv[(fr>=a)&(fr<b)].sum()/sv.sum()+1e-9)
rows = []
for a,b in ph:
    s = st[a:b]; 
    if np.isfinite(s).sum() < 6: continue
    v = s[np.isfinite(s)]; k = max(3, len(v)//4)
    rows.append(dict(t=t(a), d=round((b-a)*hop/sr,2), st=round(float(np.median(v)),1), rng=round(float(np.percentile(v,90)-np.percentile(v,10)),1),
                     end=round(float(np.median(v[-k:])-np.median(v[:-k])),1), db=round(float(np.mean(db[a:b])-np.mean(db[sp])),1)))
fin = st[np.isfinite(st)]
out = dict(file=f, dur=round(len(y)/sr,1), f0_med=round(float(med),1), f0_p10=round(float(np.nanpercentile(f0,10)),1), f0_p90=round(float(np.nanpercentile(f0,90)),1),
  spread_st=round(float(np.percentile(fin,90)-np.percentile(fin,10)),1), words=W, wpm=round(W/T*60) if W else None, aksh_per_s=round(ak/talk,2) if ak else None,
  talk_share=round(talk/T,2), phrases=len(ph), phrase_med=round(float(np.median([(b-a)*hop/sr for a,b in ph])),2),
  pause_med=round(float(np.median(g)),2), pause_p90=round(float(np.percentile(g,90)),2), pause_max=round(float(g.max()),2), pauses_per_min=round(len(g)/T*60,1),
  long_pauses=[x for x in gaps if x[1]>=0.8], loud_sd=round(float(np.std([r["db"] for r in rows])),1), phrase_st_sd=round(float(np.std([r["st"] for r in rows])),1),
  end_fall=round(float(np.median([r["end"] for r in rows])),1), low=round(float(band(60,250)),1), mid=round(float(band(250,2000)),1), pres=round(float(band(2000,5000)),1), air=round(float(band(5000,8000)),1),
  floor=round(float(np.percentile(db[~sp],50)-ref),1) if (~sp).any() else None, rows=rows)
json.dump(out, open(f.replace(".wav",".json"),"w"), ensure_ascii=False); print({k:v for k,v in out.items() if k not in("rows","long_pauses","file")})
