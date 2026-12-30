"""The first three lines are the approved clip's own recording (its lips are rendered to it); the rest is this episode's. Run once after short_voice.py."""
import json, subprocess, sys
C = '../../prototypes/real-person-test'; T = json.load(open('timeline.json')); assert T.get('spliced') is None, 'already spliced'; O = json.load(open(C + '/captions.json')); CUT = 10.36
q = T['beats'][3]['start'] - .02; off = CUT - q
subprocess.run(['cp', 'voice.wav', '/tmp/voice_new.wav'], check=True)
lufs = lambda a, b, f: float([l for l in subprocess.run(['ffmpeg', '-hide_banner', '-ss', str(a), '-t', str(b), '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines() if 'I:' in l][-1].split()[1])
g = lufs(q, 60, '/tmp/voice_new.wav') - lufs(0, CUT, C + '/voice.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', str(CUT), '-i', C + '/voice.wav', '-ss', str(q), '-i', '/tmp/voice_new.wav', '-filter_complex', f'[0:a]aresample=48000,aformat=channel_layouts=mono,volume={g}dB,afade=t=out:st={CUT - .03}:d=0.03[a];[1:a]aresample=48000,aformat=channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1,alimiter=limit=0.95:level=0', 'voice.wav'], check=True)
mv = lambda b: {**b, 'start': round(b['start'] + off, 3), 'end': round(b['end'] + off, 3), 'words': [{**w, 's': round(w['s'] + off, 3), 'e': round(w['e'] + off, 3)} for w in b['words']]}
T['beats'] = O['beats'][:3] + [mv(b) for b in T['beats'][3:]]; T['beats'][2]['end'] = CUT; T['duration'] = round(T['duration'] + off, 3); T['spliced'] = round(off, 3); json.dump(T, open('timeline.json', 'w'), indent=1); print(off, g, T['duration'])
