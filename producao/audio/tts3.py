import json,sys,os,urllib.request,numpy as np,soundfile as sf
ROOT='/tmp/claude-0/s/167829805459/scratchpad/'
D=ROOT+'ad3/voz/'

# Vozes ElevenLabs disponíveis na conta (verificadas em 13/12/2026 via /v2/voices).
# Não há voz feminina pt-BR na conta ainda: 'malibu' continua no Kokoro (pf_dora)
# até o usuário clonar/escolher uma voz feminina na ElevenLabs.
ELEVEN_VOICES={'pm_paulo':'Qrdut83w0Cr152Yb4Xn3','pm_marcos':'vg59CKS3V0y1IGGzYVgn'}

def eleven_tts(texto,voice_id,estabilidade=0.5,similaridade=0.75):
    # xi-api-key é só um placeholder: o proxy desta sessão injeta a chave real.
    req=urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=pcm_24000',
        data=json.dumps({'text':texto,'model_id':'eleven_multilingual_v2',
                          'voice_settings':{'stability':estabilidade,'similarity_boost':similaridade}}).encode(),
        headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=60) as r:
        pcm=r.read()
    x=np.frombuffer(pcm,dtype='<i2').astype(np.float32)/32768.0
    return x,24000

_kokoro=None
def kokoro_tts(texto,voice,speed):
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        M=ROOT+'kokoro_model/'
        _kokoro=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
    x,sr=_kokoro.create(texto,voice=voice,speed=speed,lang='pt-br')
    return np.asarray(x,np.float32),sr

ads={
 'malibu':('kokoro','pf_dora',1.0,["Sua varanda está pronta para o fim de ano?","Conjunto Malibu, direto no site da SurgiLar.","Seis peças: sofá de três lugares, duas poltronas, mesa champanheira e duas mesas de canto.","Corda náutica, madeira cumaru e alumínio com solda TIG.","Inspirado em Malibu: conforto, imponência e elegância.","Chame no direct. Valor de hoje no site."]),
 'studios':('eleven','pm_paulo',1.0,["Seu cliente achou seu Instagram. E agora?","Parece uma loja fechada.","Sem padrão. Sem constância. Sem identidade.","O problema não é o seu produto. É a sua vitrine.","Planejamos a semana.","Gravamos e editamos.","Organizamos a sua identidade.","Mesma empresa. Outra vitrine.","Segue a GL12 Studios e comenta QUERO."]),
 'consult':('eleven','pm_marcos',1.0,["Quantos clientes você deixou sem resposta esta semana?","Anotado em qualquer lugar. Esquecido no dia seguinte.","Venda não se perde só para a concorrência. Perde-se no esquecimento.","Registre cada contato.","Organize o funil.","Receba o lembrete.","Tudo em um só lugar.","Segue a GL12 Consulting e comenta CRM."]),
}
out={}
for n,(engine,v,sp,ls) in ads.items():
    out[n]=[]
    for i,t in enumerate(ls):
        if engine=='eleven':
            x,sr=eleven_tts(t,ELEVEN_VOICES[v])
        else:
            x,sr=kokoro_tts(t,v,sp)
        nz=np.where(np.abs(x)>.01)[0]; x=x[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.08*sr)]
        sf.write(D+f'{n}_{i}.wav',x,sr); out[n].append(round(len(x)/sr,2)); print(n,i,engine,round(len(x)/sr,2),t,flush=True)
json.dump(out,open(D+'dur.json','w'))
