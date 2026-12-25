# vozes do especial de Natal -> <chave>/aud/sNN.wav + <chave>/timeline.json (tempo por palavra)
import json,base64,re,sys,os,urllib.request,numpy as np,soundfile as sf
P,M='Qrdut83w0Cr152Yb4Xn3','vg59CKS3V0y1IGGzYVgn';SR=24000
R={
'hnoelstud':[('Na minha cidade, todo mundo mandava cartinha pro Papai Noel.',P,1,.45),('Mas esse ano, todo mundo mandou mensagem.',P,1,.35),('Oi, Noel! Chegou minha cartinha? Noel? Tá aí?',P,1,.35),
 ('E o coitado respondia uma por uma. De luva.',P,1,.35),('Essa tela não funciona com luva!',M,.9,.5),('Então o duende chamou a GL12 Studios.',P,1,.45),
 ('E fizeram um site pro Natal: a criança escolhe o presente, coloca o endereço, e envia.',P,1,.35),('O pedido já chega organizado, e nenhum se perde.',P,1,.35),('Ho, ho, ho! Agora sim!',M,.9,.45),('Feliz Natal! Segue a GL12 Studios e comenta SITE.',P,1,1.5)],
'hnoelcons':[('Na minha cidade, todo mundo acha que a oficina do Papai Noel é organizada.',M,1,.35),('Não era.',M,1,.5),('Cada duende fazia o que achava que era pra fazer.',M,1,.35),
 ('Resultado: três ursinhos iguais, pra mesma criança.',M,1,.4),('E a bicicleta do João? Ninguém fez.',M,1,.4),('Ué, eu achei que era você!',P,1.17,.5),('Então o Noel chamou a GL12 Consulting.',M,1,.45),
 ('Cada pedido ganhou um responsável, um prazo e uma etapa.',M,1,.4),('E na noite de Natal, saiu tudo. Até a bicicleta do João.',M,1,.45),('Feliz Natal! Segue a GL12 Consulting e comenta ORGANIZA.',M,1,1.5)],
'hnoelsurg':[('Na minha cidade, todo mundo ganhou presente do Papai Noel.',P,1,.4),('Mas ninguém perguntou o que ele queria ganhar.',P,1,.4),('Ele passou a noite subindo em telhado, descendo chaminé e carregando saco.',P,1,.35),
 ('Chegou em casa com dor até na barba.',P,1,.35),('Eu só queria sentar.',M,.9,.5),('Aí a Mamãe Noel apareceu com um presente enorme.',P,1,.35),
 ('Era o Puff Comfy, da SurgiLar. Ele se molda no corpo e aguenta até cento e sessenta quilos.',P,1,.35),('Cento e sessenta? Então cabe eu e a ceia!',M,.9,.45),('Esse ano, o melhor presente foi o descanso.',P,1,.45),('Feliz Natal da SurgiLar. Chama no direct.',P,1,3.6)],
'mnatstud':[('Esse vídeo começa com uma bolinha de Natal.',P,1,.22),('Ela cai... e vira um pixel.',P,1,.28),('Os pixels viram uma árvore.',P,1,.3),('E a árvore... vira um site.',P,1,.34),
 ('É isso que a gente faz o ano inteiro: pega uma ideia pequena, e tira ela do papel.',P,1,.36),('Feliz Natal, da GL12 Studios.',P,1,.4),('Comenta IDEIA aqui embaixo, que eu te chamo no direct.',P,1,1.8)],
'mnatcons':[('Nesse Natal, a sua empresa tem três presentes pra abrir.',M,1,.3),('O primeiro: o que deu certo esse ano. Repete.',M,1,.34),('O segundo: o que só deu trabalho. Corta.',M,1,.34),('E o terceiro: aquela ideia que ficou pra depois.',M,1,.26),
 ('Essa ganha um dono, e uma data.',M,1,.34),('Pronto. O próximo ano já tem um plano.',M,1,.36),('Feliz Natal, da GL12 Consulting.',M,1,.4),('Comenta PLANO aqui embaixo, que eu te chamo no direct.',M,1,1.8)],
'mnatsurg':[('O lugar mais disputado do Natal não é a mesa da ceia.',P,1,.36),('É esse aqui.',P,1,.6),('Puff Comfy. Você senta... e ele se molda em você.',P,1,.36),('A casa cheia. A conversa boa. E ninguém querendo levantar.',P,1,.4),
 ('A SurgiLar deseja a você, um Feliz Natal.',P,1,.4),('Chama no direct.',P,1,3.6)]}
def fala(t,v):
    q=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=pcm_24000',data=json.dumps({'text':t,'model_id':'eleven_v3','language_code':'pt','voice_settings':{'stability':.5}}).encode(),headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    with urllib.request.urlopen(q,timeout=90) as r:j=json.load(r)
    a=j['alignment'];w=[];c=None
    for ch,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if ch.isspace():
            if c:w.append(c);c=None
        else:c=[s,e] if c is None else [c[0],e]
    if c:w.append(c)
    return np.frombuffer(base64.b64decode(j['audio_base64']),'<i2').astype(np.float32)/32768,w
for K in (sys.argv[1:] or R):
    os.makedirs(K+'/aud',exist_ok=True);t=.25;out=[]
    for i,(txt,v,f,gap) in enumerate(R[K]):
        # pronúncia: GL Doze / Cômfi / Surrgilar (o texto na tela continua certo; mesmo número de palavras fora do GL12)
        dito=txt.replace('GL12','GL-Doze').replace('Comfy','Cômfi').replace('SurgiLar','Surrgilar')
        x,w=fala(dito,v);disp=txt.split()
        assert len(w)==len(disp),(txt,len(w))
        nz=np.where(np.abs(x)>.01)[0];a0=max(0,nz[0]-480);x=x[a0:nz[-1]+1900]
        w=[[max(0,a-a0/SR)/f,min(len(x)/SR,b-a0/SR)/f] for a,b in w]
        if f!=1:x=np.interp(np.arange(0,len(x)-1,f),np.arange(len(x)),x).astype(np.float32)
        sf.write(f'{K}/aud/s{i:02d}.wav',x,SR);d=len(x)/SR
        out.append({'start':round(t,3),'dur':round(d,3),'words':[{'w':q,'s':round(a,3),'e':round(b,3)} for q,(a,b) in zip(disp,w)]});t+=d+gap
    json.dump({'total':round(t,3),'lines':out},open(K+'/timeline.json','w'),ensure_ascii=False);print(K,round(t,2),[l['dur'] for l in out],flush=True)
