// Vídeo 2 — A dupla perfeita
const VID={pasta:'v2',F0:39.72,
LEG:[[0,'',0],[2.76,'na|2.78 sua|3.08 empresa|3.36',0],[4.16,'eu|4.18 tenho|4.32 a|4.48',0],[4.58,'solução|4.6 perfeita|5.22',0,'ser'],[5.76,'pra|5.78 você|5.96',0],[6.66,'e é o|6.68',0],[7.05,'',0],[8.02,'da|8.04',0,'logo',8.44],[9.2,'',0],
[9.33,'e olha|9.33 essa|9.75',0],[10.15,'',0],[14.38,'para o|14.41 melhor|14.67',0],[15.18,'apoio|15.21/dos pés|15.89',0,'duas',0,128],[16.9,'sim,|16.95 a gente|17.15 tem|17.47',0],[17.62,'a|17.63 dupla|17.73 perfeita|18.13',0],[18.83,'para o seu|18.85',0],[19.29,'ambiente',0,'vib'],[20.18,'',0],[21.86,'na medida|21.89 certa|22.53',0],[23.22,'você|23.25 já|23.51 sabe,|23.71',0],[24.22,'é|24.25 aqui|24.35',0],[25.5,'',0],
[25.66,'você|25.67 sabia|25.91',0],[26.25,'que|26.27 temos|26.43',0],[26.74,'',0],[28.63,'para|28.65',0],[28.86,'empresas?',0,'bold'],[30.15,'sim,|30.19 para|30.51 empresas|30.79',0],[31.37,'então, se|31.39',0],[31.84,'você|31.85 é de|32.19',0],[32.52,'você é de|32.0',0,'pin',32.55,'Curitiba'],[33.24,'e região|33.25/metropolitana|33.97',0,'duas',0,110],[35.37,'me chama|35.39/no botão|35.95',0,'seta'],[37.03,'eu tenho|37.05 uma|37.31',0],[37.45,'condição|37.47/especial|37.99',0,'duas',0,118],[38.67,'pra|38.69 você|38.85',0],[39.19,'no puff|39.21 Comfy|39.5',0]],
zoom(t){let s=1.07-.07*out(p(t,0,1)),x=540,y=600;const b=(a,d,e,f)=>out(p(t,a,d))*(1-io(p(t,e,f)));const a=b(4.58,.5,6.2,.7),c=b(15.2,.5,17,.8),d=b(37.47,.5,39,.6);s+=.05*a+.045*c+.05*d;if(c>0){x=400;y=1300}return[s,x,y]},
atras(k,t,cola){
 if(t>7&&t<9.23)cola(7.9,()=>{letras(k,'Puff',440,350,'900 210px Pla',CAFE,t,7.08,{st:.04,d:.4,sai:8.42,sobe:120});escrita(k,'Comfy',690,465,'210px Vib','#B27D18',t,7.48,.40,{sai:8.44,rot:-.05})});
 if(t>10&&t<12.6)cola(10.9,()=>{letras(k,'Dupla',400,300,'900 220px Pla',CAFE,t,10.17,{st:.045,d:.42,sai:12.15,sobe:120});escrita(k,'perfeita',560,432,'220px Vib','#B27D18',t,10.95,.6,{sai:12.18,rot:-.04})});
 if(t>20&&t<22.8)cola(20.9,()=>{letras(k,'Conforto',300,300,'900 124px Pla',CAFE,t,20.20,{st:.035,d:.4,sai:22.3,sobe:90});escrita(k,'& qualidade',272,415,'122px Vib','#B27D18',t,21.10,.55,{sai:22.34,rot:-.03})});
 if(t>24.4&&t<25.57)cola(24.9,()=>logoCor(k,140,128,1.03,t,24.55));
 if(t>26.6&&t<30)cola(27.6,()=>{letras(k,'Descontos',560,265,'900 146px Pla',CAFE,t,26.75,{st:.035,d:.42,sai:28.72,sobe:100});escrita(k,'especiais',715,382,'180px Vib','#B27D18',t,27.77,.5,{sai:28.76,rot:-.05})})},
frente(k,t,cola){
 if(t<2.8){k.save();escrita(k,'Espaço de',CX,1255,'168px Vib','#fff',t,.08,.6,{sai:2.62,sh:SH,rot:-.03});letras(k,'descompressão',CX,1395,'900 122px Pla',OUROL,t,1.22,{st:.03,d:.36,sai:2.60,sh:SH,sobe:70});k.restore()}
 if(t>12.3&&t<14.5)cola(12.7,()=>{etiqueta(k,'Puff Comfy',880,600,800,395,t,12.41,14.2);etiqueta(k,'Puff Low',300,1590,330,1390,t,13.59,14.2)})}};
