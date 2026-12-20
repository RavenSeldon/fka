"""Offline masters for A Little Love. Run from project root with NumPy and LAME."""
import numpy as np
import subprocess
from pathlib import Path

rate = 32000
rng = np.random.default_rng(2849)
pi = np.pi

def encode(mix, file, level):
    pcm = np.tanh(mix / np.std(mix) * level)
    subprocess.run(['lame','--silent','-r','-s','32','--little-endian','-b','128','-',str(Path('assets')/file)],
                   input=(pcm * 30500).astype('<i2').tobytes(),check=True)

def place(mix, start, audio, gain, pan=.5):
    i = int(start*rate)
    segment = mix[i:i+len(audio)]
    segment += audio[:len(segment),None]*gain*np.sqrt([1-pan,pan])

def rain():
    n = rate*42
    bed = np.zeros((n,2))
    for side in range(2):
        f = np.fft.rfftfreq(n, 1/rate)
        shape = (f/(f+130)) / (1+(f/1300)**1.2) / (1+(f/7800)**4)
        bed[:,side] = np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*shape)
    bed[:,0] += bed[:,1]*.28
    bed[:,1] += bed[:,0]*.25
    for _ in range(6500):
        hz = rng.uniform(600,6600)
        t = np.arange(int(rate*rng.uniform(.02,.18)))/rate
        drop = (.45*np.sin(2*pi*t*hz*(1+.7*t))+rng.standard_normal(len(t)))
        drop *= (1-np.exp(-t*1250))*np.exp(-t*rng.uniform(40,200))
        place(bed,rng.uniform(0,42),drop,.39*rng.random()**3,rng.random())
    bed *= (1+.13*np.sin(2*pi*np.arange(n)*3/n))[:,None]
    encode(bed,'ambience/drizzle.mp3',.135)

def song(name, bpm, chords, melody, bars, style):
    beat = 60/bpm
    mix = np.zeros((int((beat*bars*4+6)*rate),2))
    def key(note, start, length, gain, voice, pan):
        t = np.arange(int(length*rate))/rate
        phase = 2*pi*440*2**((note-69)/12)*t
        if voice == 'felt':
            y = np.sin(phase + .5*np.sin(phase*2.002)*np.exp(-6*t)) + .28*np.sin(phase*2.0007) + .09*np.sin(phase*3.006)
            y *= np.exp(-t*(1.24 if style!=1 else .87)) * (1-np.exp(-t*110))
        elif voice == 'pad':
            y = sum(np.sin(phase*k+.08*np.sin(t*2)) for k in [.997,1,1.003])*.33
            y *= np.sin(pi*t/length)**1.5
        else:
            y = (np.sin(phase)+.19*np.sin(phase*2)) * np.exp(-t*.59)*(1-np.exp(-t*20))
        y *= np.clip((length-t)/.16,0,1)
        place(mix,start,y,gain,pan)
    for bar in range(bars):
        chord = chords[bar%len(chords)]
        at = bar*4*beat
        for j,note in enumerate(chord[1:]):
            key(note,at+j*.032,beat*5,.17*rng.uniform(.65,1),'felt',.2+j*.13)
            key(note,at,beat*6,.102,'pad',.8-j*.15)
        key(chord[0],at,beat*4,.32,'bass',.5)
        if 4<=bar<bars-3 and style!=1:
            key(chord[0]+(7 if bar%2 else 12),at+beat*2.78,beat*1.2,.14,'bass',.5)
            t = np.arange(int(.4*rate))/rate
            for step in ([0,2.55] if bar%2==0 else [0,1.78,3.5]):
                kick = np.sin(2*pi*(49*t+1.48*(1-np.exp(-39*t))))*np.exp(-12*t)
                place(mix,at+step*beat,kick,.48)
            for step in range(8):
                s = rng.standard_normal(len(t))
                hat = np.diff(s,prepend=0)*np.exp(-t*76)
                place(mix,at+(step*.5+(step%2)*.06)*beat,hat,rng.uniform(.009,.028),.65)
            snare = (np.convolve(s,np.ones(7)/7,mode='same')+.22*np.sin(2*pi*t*183))*np.exp(-t*24)
            place(mix,at+2.03*beat,snare,.19,.43)
        if bar>=2 and bar<bars-1:
            for step,idx in enumerate(melody[bar%4]):
                if idx is None or (bar%8==7 and step>1): continue
                key(chord[1+idx]+12,at+beat*([.54,1.56,2,3.55][step])+rng.uniform(0,.038),
                    beat*3.2,.115*rng.uniform(.7,1.15),'felt',rng.uniform(.32,.7))
    dry = mix.copy()
    for delay,amp in [(beat*.75,.15),(beat*1.5,.07),(.051,.06),(.094,.045)]:
        offset = int(rate*delay)
        mix[offset:] += dry[:-offset,::-1]*amp
    for delay in rng.uniform(.07,2,27):
        offset = int(rate*delay)
        mix[offset:] += dry[:-offset]*.066*np.exp(-delay*1.6)
    mix[-rate*5:] *= np.linspace(1,0,rate*5)[:,None]
    encode(mix, 'music/'+name+'.mp3', .158)

rain()
song('afterglow',74,[[38,53,57,60,64],[31,53,57,59,62],[36,52,55,59,62],[33,52,55,59,60]],
    [[3,2,None,1],[None,1,0,None],[2,None,1,0],[None,1,None,None]],40,0)
song('low-tide',62,[[34,53,57,60,62],[33,53,57,60,64],[31,50,53,57,58],[29,48,52,55,57]],
    [[None,None,1,2],[3,None,None,None],[None,2,1,None],[0,None,None,None]],32,1)
song('night-bus',84,[[30,49,52,56,57],[35,51,54,57,61],[32,51,54,59,63],[37,52,56,59,63]],
    [[0,2,None,3],[1,None,0,None],[2,None,1,2],[3,2,None,1]],44,2)
