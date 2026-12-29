# Every reel frame from assets/clips/screen, then renders/9x16.mp4.
#   python scripts/render.py storyboard <still.png@seconds> ... --total <reel seconds>   storyboard frames from stills
#   python scripts/render.py storyboard <frame> ...            storyboard frames from captured clip frames
#   python scripts/render.py all [--jobs N]
import sys, os, glob, subprocess, json, numpy as np
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
FPS = json.load(open('reel.json')).get('fps', 30)
CL = sorted(glob.glob('assets/clips/screen/*.jpg')); N = len(CL)
def tint_of(p):
    from stage import screen_tint
    return screen_tint(np.asarray(Image.open(p).reduce(4)).astype(np.float32))
def one(job):
    i, col, br = job
    from stage import frame
    frame(Image.open(CL[i]), i / FPS, N / FPS, (np.array(col), br)).save(f'assets/frames/{i:05d}.jpg', quality=95); return i
if __name__ == '__main__':
    jobs_n = int(sys.argv[sys.argv.index('--jobs') + 1]) if '--jobs' in sys.argv else max(1, os.cpu_count() - 2)
    if sys.argv[1] == 'storyboard':
        from stage import frame
        os.makedirs('storyboard', exist_ok=True)
        for a in sys.argv[2:]:
            total = float(sys.argv[sys.argv.index('--total') + 1]) if '--total' in sys.argv else N / FPS
            if a.startswith('--') or a.replace('.', '').isdigit() and sys.argv[sys.argv.index(a) - 1] == '--total': continue
            if '@' in a: src, t = a.split('@'); t = float(t)          # a still at reel time t: stills/site-44.png@48.3
            else: src, t = CL[int(a)], int(a) / FPS
            out = f"storyboard/sb-{os.path.basename(src).rsplit('.', 1)[0]}.jpg"
            frame(Image.open(src), t, total).save(out, quality=90); print(out)
        sys.exit()
    os.makedirs('assets/frames', exist_ok=True)
    with Pool(jobs_n) as p: T = p.map(tint_of, CL)
    col = np.array([t[0] for t in T]); br = np.array([t[1] for t in T])
    for i in range(1, N):     # the room light eases between sections instead of flickering
        col[i] = col[i - 1] + (col[i] - col[i - 1]) * 0.12; br[i] = br[i - 1] + (br[i] - br[i - 1]) * 0.12
    with Pool(jobs_n) as p:
        for k, _ in enumerate(p.imap_unordered(one, [(i, col[i].tolist(), float(br[i])) for i in range(N)], chunksize=8)):
            if k % 300 == 0: print('frame', k, '/', N, flush=True)
    os.makedirs('renders', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', 'assets/frames/%05d.jpg', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
                    '-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                    '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', 'renders/9x16.mp4'], check=True)
    print('renders/9x16.mp4', N, 'frames')
