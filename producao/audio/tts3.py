import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
M='/tmp/claude-0/s/815608901319/scratchpad/kokoro_model/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
D='/tmp/claude-0/s/815608901319/scratchpad/ad3/voz/'
ads={
 'malibu':('pf_dora',1.0,["Sua varanda está pronta para o fim de ano?","Conjunto Malibu, direto no site da SurgiLar.","Seis peças: sofá de três lugares, duas poltronas, mesa champanheira e duas mesas de canto.","Corda náutica, madeira cumaru e alumínio com solda TIG.","Inspirado em Malibu: conforto, imponência e elegância.","Chame no direct. Valor de hoje no site."]),
 'studios':('pm_alex',1.08,["Seu cliente achou seu Instagram. E agora?","Parece uma loja fechada.","Sem padrão. Sem constância. Sem identidade.","O problema não é o seu produto. É a sua vitrine.","Planejamos a semana.","Gravamos e editamos.","Organizamos a sua identidade.","Mesma empresa. Outra vitrine.","Segue a GL12 Studios e comenta QUERO."]),
 'consult':('pm_alex',1.08,["Quantos clientes você deixou sem resposta esta semana?","Anotado em qualquer lugar. Esquecido no dia seguinte.","Venda não se perde só para a concorrência. Perde-se no esquecimento.","Registre cada contato.","Organize o funil.","Receba o lembrete.","Tudo em um só lugar.","Segue a GL12 Consulting e comenta CRM."]),
}
out={}
for n,(v,sp,ls) in ads.items():
    out[n]=[]
    for i,t in enumerate(ls):
        x,sr=k.create(t,voice=v,speed=sp,lang='pt-br'); x=np.asarray(x,np.float32)
        nz=np.where(np.abs(x)>.01)[0]; x=x[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.08*sr)]
        sf.write(D+f'{n}_{i}.wav',x,sr); out[n].append(round(len(x)/sr,2)); print(n,i,round(len(x)/sr,2),t,flush=True)
json.dump(out,open(D+'dur.json','w'))
