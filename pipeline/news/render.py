#!/usr/bin/env python3
"""Render news posters: python3 render.py posters.json outdir
posters.json = [{"slug","theme"(uk|world|markets|tech),"tag","kicker","headline","stat"?,"statLabel"?,"summary","why","source","date"}]"""
import json, sys, os, subprocess, urllib.parse, glob
here=os.path.dirname(os.path.abspath(__file__)); items=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
chrome=next(p for p in ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser']+glob.glob(os.path.expanduser('~/.cache/puppeteer/chrome*/*/chrome-linux64/chrome')) if os.path.exists(p))
for it in items:
    url='file://'+os.path.join(here,'poster.html')+'#'+urllib.parse.quote(json.dumps(it))
    png=os.path.join(out,it['slug']+'.png')
    subprocess.run([chrome,'--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1080,1350','--virtual-time-budget=1500','--screenshot='+png,url],check=True,capture_output=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',png,'-q:v','3',png[:-4]+'.jpg'],check=True); os.remove(png)
    print(png[:-4]+'.jpg')
