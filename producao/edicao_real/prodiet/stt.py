import json,sys,subprocess
n=sys.argv[1]
r=subprocess.run(['curl','-s','-m','90','https://api.elevenlabs.io/v1/speech-to-text','-H','xi-api-key: proxy-injected','-F',f'file=@a{n}.mp3','-F','model_id=scribe_v1','-F','language_code=pt'],capture_output=True,text=True).stdout
open(f's{n}.json','w').write(r)
