import re,subprocess,json,os,time,html
UA='Mozilla/5.0'
cats=['whoosh','transition','swoosh','impact','hit','click','notification','glitch','technology','cinematic','riser','boom','camera','typing','pop','magic','interface','sci-fi','money','cash-register','bell','swipe','keyboard','paper','leather','furniture','door','rain','heartbeat','drum','applause','achievement','success','tension','suspense']
cat={}
try: cat=json.load(open('mixkit/catalogo.json'))
except: pass
for c in cats:
    for page in (1,2):
        url=f'https://mixkit.co/free-sound-effects/{c}/'+(f'?page={page}' if page>1 else '')
        r=subprocess.run(['curl','-s','-L','--max-time','25','-A',UA,'-w','%{http_code}',url],capture_output=True,text=True)
        code=r.stdout[-3:]; s=r.stdout[:-3]
        if code!='200': break
        items=re.findall(r'sfx/(\d+)/\1-preview\.mp3".*?item-grid-card__title">\s*(.*?)\s*</h2>',s,re.S)
        if not items: break
        for i,t in items:
            t=html.unescape(t.strip())
            if i not in cat: cat[i]={'titulo':t,'categorias':[c]}
            elif c not in cat[i]['categorias']: cat[i]['categorias'].append(c)
        time.sleep(.6)
    print(c,sum(1 for v in cat.values() if c in v['categorias']),flush=True)
for i,v in cat.items():
    f=f'mixkit/{i}.mp3'
    if not os.path.exists(f):
        subprocess.run(['curl','-s','--max-time','40','-A',UA,'-o',f,f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3'])
        time.sleep(.25)
json.dump(cat,open('mixkit/catalogo.json','w'),ensure_ascii=False,indent=1)
print('total',len(cat))
