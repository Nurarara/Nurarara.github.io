"""Record public ADS-B observations without generating or filling missing frames."""
import json, time, urllib.request, pathlib
url='https://api.adsb.lol/v2/point/51.5074/-0.1278/30'
fields='hex flight lat lon alt_baro gs track baro_rate t'.split()
frames=[]
fail=0
while len(frames)<60:
    start=time.monotonic()
    try:
        with urllib.request.urlopen(url,timeout=9) as response:
            data=json.load(response)
        stamp=data['now']
        if frames and stamp<=frames[-1]['now']: raise ValueError('stale')
        ac=[{k:a[k] for k in fields if k in a} for a in data['ac'] if a.get('alt_baro')!='ground' and 'lat' in a and 'lon' in a]
        frames.append(dict(now=stamp,ac=ac))
        path=pathlib.Path('sample.tmp')
        path.write_text(json.dumps(dict(source=url,license='ODbL-1.0',frames=frames),separators=(',',':')))
        path.replace('sample.json')
        print(len(frames),stamp,len(ac),flush=True)
        fail=0
    except Exception as exc:
        print(exc,flush=True)
        fail+=1
        if fail>=3: raise
    if len(frames)<60: time.sleep(max(0,10*2**fail-(time.monotonic()-start)))
