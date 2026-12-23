// Vídeo 1 — Entrega na ProDiet
const VID={pasta:'v1',F0:38.55,
LEG:[[0,'',0],[2.86,'entregando|2.88',0],[3.9,'',0],[5.44,'de|5.44 puff|5.66 Comfy|6.04',0],[6.5,'',0],
[6.59,'você|6.59 sabia|6.97',0],[7.41,'que as|7.41 empresas|7.63',0],[8.09,'estão|8.09',0],[8.75,'investindo',0,'bold'],[9.5,'cada|9.51 vez|9.95 mais|10.31',0],[10.95,'nos seus|10.97',0],[11.45,'colaboradores?',0,'ser1'],[12.5,'e pra isso,|12.61',0],[13.55,'tem a|13.57',0],[14.05,'',0],[15.1,'dos|15.11 funcionários|15.37',0],[15.9,'da|15.91 empresa|16.01',0],[16.58,'',0],
[16.66,'eu tenho a|16.66',0],[17.1,'',0],[18.26,'pra|18.28 você|18.46',0],[19.05,'é o|19.12',0],[19.3,'',0],[20.1,'da|20.12',0,'logo',20.32],[20.95,'',0],
[20.99,'o tecido|20.99 é o|21.81',0],[22.0,'Corano|22.03/premium|22.77',0,'duas',0,128],[23.45,'acabamento|23.47',0],[24.15,'feito|24.17 com|24.63',0],[24.83,'costura dupla',0,'costura'],[25.93,'pesponto|25.95',0],[26.9,'dando|26.91',0],[27.15,'maior|27.17/reforço|27.59',0,'duas',0,104],[28.15,'à|28.17 peça|28.31',0],[28.95,'o|29.01 enchimento|29.13',0],[29.8,'é|29.81',0],[30.0,'flocos de isopor|30.03/e espuma|31.19',0,'duas',0,96],[31.8,'',0],
[31.87,'e|31.87 temos|31.97',0],[32.25,'',0],[34.4,'para|34.43',0],[34.68,'empresas',0,'vib'],[35.78,'se|35.81 você|35.93 quer|36.23',0],[36.42,'saber|36.45 mais|36.75',0],[37.75,'clica no|37.81/botão abaixo|38.15',0,'seta']],
zoom(t){let s=1.07-.07*out(p(t,0,1)),x=540,y=800;const b=(a,d,e,f)=>out(p(t,a,d))*(1-io(p(t,e,f)));const a=b(8.75,.5,10.6,.8),c=b(24.83,.5,28,.8);s+=.05*a+.05*c;if(a>0){x=480;y=560}if(c>0){x=520;y=600}return[s,x,y]},
atras(k,t,cola){const SB='rgba(255,255,255,.0)';
 if(t<3.6)cola(1.4,()=>{escrita(k,'Entrega na',500,262,'150px Vib','#A87412',t,.12,.6,{sai:3.0});letras(k,'ProDiet',540,440,'900 220px Pla',CAFE,t,1.30,{st:.045,d:.45,sai:3.02,sobe:120})});
 if(t>3.8&&t<6.53)cola(4.1,()=>{const u=p(t,3.92,.42),e=back(u,1.6);if(u>0){k.save();k.globalAlpha=cl(u*4);k.translate(255,630);const z=lerp(1.7,1,e);k.scale(z,z);if(u<.6)k.filter=`blur(${(.6-u)*24}px)`;k.font='470px DMS';k.textAlign='center';k.fillStyle=CAFE;k.fillText('15',0,0);k.restore()}escrita(k,'conjuntos',300,745,'190px Vib','#C08A20',t,4.44,.5,{rot:-.05,sh:'rgba(255,255,255,.55)',sb:14})});
 if(t>14&&t<16.6)cola(15.0,()=>{escrita(k,'área de',830,300,'140px Vib','#A87412',t,14.11,.36);letras(k,'descanso',835,405,'900 90px Pla',CAFE,t,14.41,{st:.03,d:.4,sobe:70})});
 if(t>17&&t<19.4)cola(17.9,()=>{letras(k,'Solução',520,310,'900 190px Pla',CAFE,t,17.10,{st:.04,d:.42,sai:18.95,sobe:110});escrita(k,'perfeita',560,452,'210px Vib','#B27D18',t,17.68,.5,{sai:18.98,rot:-.04})});
 if(t>19.2&&t<20.97)cola(19.6,()=>{letras(k,'Puff',330,330,'900 230px Pla',CAFE,t,19.30,{st:.04,d:.4,sobe:120});escrita(k,'Comfy',640,440,'230px Vib','#B27D18',t,19.66,.46,{rot:-.05})});
 if(t>32.1&&t<35.4)cola(33.4,()=>{letras(k,'Descontos',798,300,'900 84px Pla',CAFE,t,32.27,{st:.03,d:.4,sai:34.15,sobe:80});escrita(k,'especiais',800,412,'150px Vib','#B27D18',t,33.33,.45,{sai:34.18,rot:-.04})});
}};
