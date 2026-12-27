"""Vozes da série CASO ABERTO (GL12 Consulting). python3 voz_caso.py [caso1 ...] -> <chave>/aud/sNN.wav + <chave>/timeline.json
Cada linha: (personagem, texto, pausa depois). [marcação] é direção de voz e não aparece na legenda."""
import json,base64,re,sys,os,time,urllib.request,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
SR=24000
VOZ={'N':'vg59CKS3V0y1IGGzYVgn','O':'hwnuNyWkl9DjdTFykrN6','L':'cyD08lEy76q03ER1jZ7y','D':'GDzHdQOi6jjf8zaXhCYD','A':'7u8qsX4HQsSHJ0f8xsQZ','C':'QHXbC1UI61ujIZ9SUNGc'}
VIN=2.75  # espaço da vinheta
R={
'caso1':[('N','Na empresa do Osvaldo, sumiu um pedido inteiro.',.3),('N','Quarenta caixas. Vendidas, pagas... e nunca entregues.',.4),('O','[angry] Alguém aqui dentro fez isso.',VIN),
 ('N','Então ele chamou a Lívia, da GL12 Consulting.',.35),('L','Quem viu esse pedido por último?',.35),('D','[defensive] Eu passei pro Nando!',.2),('A','[nervous] Pra mim não chegou nada.',.45),
 ('N','A Lívia não procurou um culpado. Procurou o caminho do pedido.',.4),('N','Do telefone, pro papel. Do papel, pra mesa. E da mesa...',.45),('L','Achei. Estava aqui, atrás do monitor.',.45),
 ('N','Agora, todo pedido entra num lugar só: com número, prazo e responsável.',.4),('N','Caso encerrado.',.75),('N','Só que, no mesmo dia, o estoque não bateu.',.45),('N','Segue a GL12 Consulting e comenta PEDIDO.',1.6)],
'caso2':[('N','A folha dizia doze caixas. A prateleira dizia zero.',.35),('N','Então, de madrugada, o Osvaldo foi vigiar o estoque.',.35),('O','[whispers] Hoje eu pego esse ladrão.',VIN),
 ('N','Duas da manhã. Três da manhã. Nada.',.4),('N','Até que uma luz apareceu no corredor.',.5),('O','[shouting] Parado aí!',.25),('A','[scared] Calma, chefe! Sou eu! Vim buscar as caixas da entrega das seis!',.45),
 ('N','De manhã, a Lívia fez uma pergunta só.',.3),('L','E você anotou a saída?',.45),('A','[hesitant] Anotar... onde?',.6),('N','Ninguém roubava nada. As caixas saíam, e ninguém registrava.',.4),
 ('N','Agora, entrou, anota. Saiu, anota. E a planilha avisa antes de acabar.',.4),('N','Caso encerrado.',.75),('N','Mas, naquela semana, o maior cliente parou de responder.',.45),('N','Segue a GL12 Consulting e comenta CONTROLE.',1.6)],
'caso3':[('N','O maior cliente do Osvaldo sumiu. Sem briga, sem reclamação, sem aviso.',.35),('O','[angry] Foi a concorrência. Certeza!',.35),('L','Me mostra a última conversa.',VIN),
 ('D','[nervous] Ele pediu um preço... faz vinte dias.',.35),('L','E quem respondeu?',1.7),('N','A mensagem foi lida. E ficou ali, embaixo de outras cinquenta.',.45),('N','Ninguém roubou o cliente. Ele só cansou de esperar.',.45),
 ('D','[nervous] Seu Álvaro? É a Duda. Eu tô te devendo uma resposta.',.6),('N','E ele atendeu.',.5),('N','Agora, no CRM, quem espera resposta aparece em vermelho. Com nome, e data pra retornar.',.4),('N','Caso encerrado.',.75),
 ('N','Só que o mês fechou. E o dinheiro não estava na conta.',.45),('N','Segue a GL12 Consulting e comenta CLIENTE.',1.6)],
'caso4':[('N','Ele vendeu bem o mês inteiro. E a conta amanheceu vazia.',.35),('O','[angry] Cida! Cadê o meu dinheiro?',.35),('C','[calm] Senta, Osvaldo. Eu vou te mostrar.',VIN),
 ('N','Ela e a Lívia puseram tudo na parede. Nota por nota.',.35),('N','Aluguel. Fornecedor. Frete.',.4),('N','E, no meio delas... o churrasco de domingo. A geladeira nova. A moto do sobrinho.',.45),
 ('L','O senhor paga a casa com o dinheiro da empresa?',.4),('O','[confused] Ué... é tudo meu!',.5),('N','Era ali que o dinheiro sumia. Duas vidas, no mesmo bolso.',.45),
 ('N','Agora, a casa tem uma conta, e a empresa tem outra. E o Osvaldo recebe um valor fixo por mês.',.4),('N','Caso encerrado.',.75),('N','Na manhã seguinte, a Dona Cida não apareceu.',.45),('N','Segue a GL12 Consulting e comenta DINHEIRO.',1.6)],
'caso5':[('N','A Dona Cida faltou um dia. E a empresa inteira parou.',.3),('D','[worried] Quem paga o fornecedor?',.12),('A','[worried] Cadê a nota da entrega?',.12),('O','[shouting] Alguém sabe a senha?',VIN),
 ('N','Ninguém sabia. Vinte anos de empresa, guardados numa cabeça só.',.4),('N','Então a Lívia foi até a casa dela.',.35),('C','[tired] É só uma gripe, minha filha.',.35),('L','Dona Cida, me conta como a senhora faz?',.4),
 ('N','Ela contou. A Lívia escreveu. Passo por passo.',.4),('N','Virou um manual simples, que qualquer um da equipe consegue seguir.',.4),('N','Agora, quando ela falta, a empresa continua. E ela descansa.',.4),('N','Caso encerrado.',.75),
 ('N','Mas a Lívia percebeu uma coisa: em todos os casos, aparecia a mesma sombra.',.45),('N','Segue a GL12 Consulting e comenta MANUAL.',1.6)],
'caso6':[('N','Cinco casos. Cinco pistas. E, em todas elas, a mesma sombra.',.35),('L','[serious] Ninguém sai dessa sala.',VIN),('L','O pedido. O estoque. O cliente. O dinheiro. Tudo passava pela mesma pessoa.',.35),
 ('A','[scared] Não fui eu!',.4),('N','Então, ela acendeu a luz.',.7),('O','[shocked] Eu?',.7),('L','Tudo morava na sua cabeça, seu Osvaldo. E uma cabeça só não dá conta.',.5),
 ('N','Não tinha ladrão. Tinha uma empresa inteira, dentro de um homem só.',.45),('N','Então eles tiraram tudo de lá. Cada coisa ganhou um lugar, e um dono.',.45),('N','Naquela sexta, o Osvaldo saiu às seis. E ninguém precisou ligar pra ele.',.5),
 ('O','[warmly] Hoje o pai janta em casa.',.7),('N','Caso encerrado.',.9),('N','E na sua empresa, quem é a sombra?',.45),('N','Segue a GL12 Consulting e comenta SOMBRA.',1.7)],
'casot':[('N','Sumiu um pedido.',.18),('N','Sumiu o estoque.',.18),('N','Sumiu o maior cliente.',.18),('N','E sumiu o dinheiro.',.35),('O','[angry] Alguém aqui dentro fez isso.',.35),('L','[serious] Ninguém sai dessa sala.',.5),
 ('N','Caso Aberto. A nova série da GL12 Consulting.',.45),('N','Segue, e comenta CASO, pra não perder o primeiro episódio.',1.6)]}
def fala(q,t):
    c=json.dumps({'text':t,'model_id':'eleven_v3','language_code':'pt','voice_settings':{'stability':.5}}).encode()
    for n in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOZ[q]}/with-timestamps?output_format=pcm_24000',data=c,headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'}),timeout=120) as r:j=json.load(r)
            break
        except Exception as e:
            if n==4:raise
            time.sleep(3+4*n)
    a=j['alignment'];w=[];c=None;tag=False
    for ch,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if ch=='[':tag=True
        if tag:tag=ch!=']';continue
        if ch.isspace():
            if c:w.append(c);c=None
        else:c=[s,e] if c is None else [c[0],e]
    if c:w.append(c)
    return np.frombuffer(base64.b64decode(j['audio_base64']),'<i2').astype(np.float32)/32768,w
def linha(K,i,q,txt):
    disp=re.sub(r'\[.*?\]\s*','',txt);x,w=fala(q,txt.replace('GL12','GL-Doze'));D=disp.split();assert len(w)==len(D),(txt,len(w))
    nz=np.where(np.abs(x)>.012)[0];a0=max(0,nz[0]-480);x=x[a0:nz[-1]+1700].copy();x[-600:]*=np.linspace(1,0,min(600,len(x)));n=len(x)/SR
    x*=.1/np.sqrt((x[np.abs(x)>.01]**2).mean());pk=np.abs(x).max();x*=min(1,.95/pk);sf.write(f'{K}/aud/s{i:02d}.wav',x,SR)
    h=SR//60;m=x[:len(x)//h*h].reshape(-1,h);v=np.sqrt((m**2).mean(1));v=np.convolve(v,[.25,.5,.25],'same');v=np.clip(v/(np.percentile(v,92)+1e-6),0,1)
    return {'q':q,'dur':round(n,3),'words':[{'w':p,'s':round(min(n,max(0,a-a0/SR)),3),'e':round(min(n,b-a0/SR),3)} for p,(a,b) in zip(D,w)],'env':[int(z*9.99) for z in v]}
if __name__=='__main__':
    T=[]
    for K in (sys.argv[1:] or R):os.makedirs(K+'/aud',exist_ok=True);T+=[(K,i,q,x) for i,(q,x,_) in enumerate(R[K])]
    with ThreadPoolExecutor(3) as ex:O=dict(zip([(a[0],a[1]) for a in T],ex.map(lambda a:linha(*a),T)))
    for K in (sys.argv[1:] or R):
        t=.3;out=[]
        for i,(_,_,g) in enumerate(R[K]):l=O[K,i];out.append({'start':round(t,3),**l});t+=l['dur']+g
        json.dump({'total':round(t,3),'lines':out},open(K+'/timeline.json','w'),ensure_ascii=False);print(K,round(t,1),[l['dur'] for l in out],flush=True)
