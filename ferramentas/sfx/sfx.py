#!/usr/bin/env python3
"""Busca e escolhe efeitos sonoros da biblioteca, sem repetir entre vídeos.

  python3 sfx.py --dir BIB buscar   --marca studios --tipo whoosh [--dur-max 2] [-n 15]
  python3 sfx.py --dir BIB escolher --marca surgilar --tipo whoosh --video NOME [-n 1]
  python3 sfx.py --dir BIB resumo

marca: studios | consulting | surgilar | geral
tipo : whoosh impacto clique digital notificacao tensao digitacao camera papel dinheiro pop brilho sucesso coracao porta ambiente outros
'escolher' registra o uso em usados.json para o mesmo som não se repetir em outro vídeo.
"""
import argparse, json, os, random
from collections import Counter
MARCAS={'studios':'gl12_studios_tecnologico','consulting':'gl12_consulting_serio','surgilar':'surgilar_elegante','geral':'geral'}
ap=argparse.ArgumentParser(); ap.add_argument('--dir',required=True)
sp=ap.add_subparsers(dest='cmd',required=True)
for c in ('buscar','escolher'):
    p=sp.add_parser(c); p.add_argument('--marca',required=True,choices=MARCAS); p.add_argument('--tipo')
    p.add_argument('--dur-max',type=float); p.add_argument('--dur-min',type=float); p.add_argument('-n',type=int,default=15 if c=='buscar' else 1)
    if c=='escolher': p.add_argument('--video',required=True)
sp.add_parser('resumo')
a=ap.parse_args()
cat=json.load(open(os.path.join(a.dir,'catalogo_sfx.json')))
uf=os.path.join(a.dir,'usados.json'); usados=json.load(open(uf)) if os.path.exists(uf) else {}
if a.cmd=='resumo':
    c=Counter((m,i['tipo']) for i in cat for m in i['marcas'])
    for m in MARCAS.values(): print(m, {k[1]:v for k,v in sorted(c.items()) if k[0]==m})
    print('usados:',len(usados)); raise SystemExit
mk=MARCAS[a.marca]
sel=[i for i in cat if mk in i['marcas'] and (not a.tipo or i['tipo']==a.tipo)
     and (a.dur_max is None or i['duracao']<=a.dur_max) and (a.dur_min is None or i['duracao']>=a.dur_min)]
if a.cmd=='buscar':
    for i in sel[:a.n]:
        p=[b for b in i['biblioteca'] if f'/{mk}/' in b][0]
        print(f"{i['duracao']:5.2f}s  {'USADO ' if p in usados else ''}{os.path.join(a.dir,p)}  [{i['nome']}]")
    print(len(sel),'encontrados')
else:
    livres=[i for i in sel if [b for b in i['biblioteca'] if f'/{mk}/' in b][0] not in usados]
    random.shuffle(livres)
    for i in livres[:a.n]:
        p=[b for b in i['biblioteca'] if f'/{mk}/' in b][0]; usados[p]=a.video; print(os.path.join(a.dir,p))
    json.dump(usados,open(uf,'w'),ensure_ascii=False,indent=1)
