import sys,os,json
SP='/tmp/claude-0/s/167829805459/scratchpad/'; sys.path.insert(0,SP); sys.path.insert(0,SP+'story')
import tts_local, defs3
for KEY in sys.argv[1:]:
    D=defs3.S3[KEY]; d=SP+f'story/{KEY}'; os.makedirs(d,exist_ok=True); os.chdir(d)
    tts_local.run([(l[2],l[0],l[1] or l[0]) for l in D['lines']],speed=D['speed'])
    t=0.25; out=[]
    for i,l in enumerate(D['lines']):
        j=json.load(open(f'aud/s{i:02d}.json')); out.append({'start':round(t,3),'dur':round(j['dur'],3),'words':j['words']}); t+=j['dur']+D.get('gaps',{}).get(i,D['gap'])
    json.dump({'total':round(t+3.2,3),'lines':out},open('timeline.json','w'),ensure_ascii=False)
    print(KEY,'TOTAL',round(t+3.2,2),[round(l['start'],1) for l in out])
