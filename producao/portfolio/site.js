const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ic=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`;

/* ---------- conteúdo ---------- */
const OBRAS={
 surgilar:[
  ['puff-trend','Puff Trend no parque','Gravação real, com textos presos no cenário e atrás das pessoas.'],
  ['puff-por-dentro','Puff Comfy por dentro','Produto recriado em 3D para mostrar enchimento, peso e revestimento.'],
  ['entrega-prodiet','Entrega na ProDiet','Entrega gravada na empresa, com legenda palavra por palavra.'],
  ['natal-surgilar-historinha','O presente do Papai Noel','Historinha animada em que o Papai Noel é quem ganha o puff.'],
  ['dupla-perfeita','Dupla perfeita','Espaço de descompressão com puffs, em gravação real.']],
 videos:[
  ['ponto','Olha esse ponto','Um ponto vira site, sistema, vídeo e rede social. No fim, o G da marca se desenha.'],
  ['site-lento','Site lento perde cliente','História em 3D sobre os segundos que fazem alguém desistir.'],
  ['truques','Truques de edição','Cinco dicas em que cada objeto puxa a cena seguinte.'],
  ['apresentacao','Quem é a GL12','Apresentação da empresa com o nosso mascote.']],
 consulting:[
  ['semana-fora','Uma semana fora','A empresa fica de pé se o dono sair por uma semana?'],
  ['caso-aberto','Caso Aberto','Trailer da série policial animada em que o culpado é a desorganização.'],
  ['caso-1','O pedido que sumiu','Caso Aberto, episódio 1. Alguém anotou, e ninguém acha.'],
  ['caso-2','O estoque fantasma','Caso Aberto, episódio 2. No papel tem, na prateleira não.']]};
const CONF=window.GL12||{};if(CONF.obras)Object.assign(OBRAS,CONF.obras);
const ZAP='5541997669974',linkZap=t=>`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
const SITES=[
 {id:'essencial',nome:'Essencial',neg:'Primeira Xícara, cafeteria fictícia',cor:'#FF8DB8',txt:'#380A10',itens:['Uma página, direto ao ponto','Botão de WhatsApp sempre à mão','Abertura em 3D que acompanha a rolagem']},
 {id:'extra',nome:'Extra',neg:'Vão Livre, escritório de arquitetura fictício',cor:'#17163A',txt:'#F3F1F8',itens:['Até cinco páginas','Formulário e localização','Uma casa que se constrói enquanto você rola']},
 {id:'deluxe',nome:'Deluxe',neg:'Conceito de loja para a SurgiLar',cor:'#E4BD87',txt:'#2B2321',itens:['Até dez páginas, com a abertura em 3D','Loja com busca, filtros, favoritos e sacola','Também pode ser com agendamento ou área de login']}];
const SERV=[
 ['Sites','Do cartão de visita de uma página à loja completa. Pensados primeiro para o celular e bonitos em qualquer tela.',['site-essencial.webp','site-extra.webp','site-deluxe.webp']],
 ['Sistemas','Agenda, pedidos, cadastro e o que mais a sua rotina repetir. A gente desenha em volta do jeito que você já trabalha.',['ponto-sistema.webp','ponto-agenda.webp','ponto-quatro.webp']],
 ['Vídeos','Gravação editada, 3D, motion e historinha animada. Com legenda, efeito sonoro e final da sua marca.',['puff-trend.webp','site-lento.webp','truques.webp','natal-surgilar-historinha.webp']],
 ['Redes','Carrossel, reels e calendário, com a identidade da empresa igual do primeiro ao último post.',['ponto.webp','truques.webp','semana-fora.webp','entrega-prodiet.webp']]];

/* ---------- carrosséis ---------- */
for(const c of $$('.carrossel')){const L=OBRAS[c.dataset.lista];
 c.innerHTML=`<div class="trilho" tabindex="0" role="group" aria-label="Galeria de vídeos">${L.map(([id,n])=>`<button class="obra" data-id="${id}" aria-label="Assistir: ${n}"><img src="midia/${id}.webp" alt="" loading="lazy" draggable="false"><video data-src="midia/${id}-previa.mp4" muted loop playsinline></video><em>${ic('play')}</em></button>`).join('')}</div><div class="placa"><button class="seta" aria-label="Anterior">${ic('esq')}</button><div aria-live="polite"></div><button class="seta" aria-label="Próximo">${ic('dir')}</button></div>`;
 const t=$('.trilho',c),cs=$$('.obra',t),pl=$('.placa>div',c);let at=-1;
 const vai=i=>{const o=cs[lim(i,0,cs.length-1)];t.scrollTo({left:o.offsetLeft+o.offsetWidth/2-t.clientWidth/2,behavior:calmo?'auto':'smooth'})};
 const pinta=()=>{const m=t.scrollLeft+t.clientWidth/2;let melhor=0,md=1e9;cs.forEach((o,i)=>{const d=(o.offsetLeft+o.offsetWidth/2-m)/o.offsetWidth,a=Math.abs(d);if(a<md){md=a;melhor=i}if(!calmo){const k=lim(a,0,2.4);o.style.transform=`translateZ(${-k*95}px) rotateY(${lim(d,-2,2)*-20}deg) scale(${1.05-Math.min(k,1)*.11})`;o.style.zIndex=10-Math.round(a*2)}});
  if(melhor!==at){at=melhor;const[,n,d]=L[at];pl.innerHTML=`<div class="troca"><h3>${n}</h3><p>${d}</p></div>`;cs.forEach((o,i)=>o.classList.toggle('foco',i===at));tocar()}};
 const tocar=()=>cs.forEach((o,i)=>{const v=$('video',o),liga=c.vendo&&Math.abs(i-at)<=(innerWidth>860?1:0)&&!calmo;if(liga){if(!v.src)v.src=v.dataset.src;v.play().then(()=>o.classList.add('toca')).catch(()=>{})}else{v.pause();o.classList.remove('toca')}});
 new IntersectionObserver(e=>{c.vendo=e[0].isIntersecting;tocar()},{threshold:.15}).observe(c);
 c.inicia=()=>inicia();t.addEventListener('scroll',()=>requestAnimationFrame(pinta),{passive:true});addEventListener('resize',pinta);
 const inicia=()=>{const o=cs[Math.min(L.length>3?2:1,cs.length-1)];t.scrollLeft=o.offsetLeft+o.offsetWidth/2-t.clientWidth/2;pinta()};inicia();addEventListener('load',inicia);
 const[a,b]=$$('.seta',c);a.onclick=()=>vai(at-1);b.onclick=()=>vai(at+1);
 t.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();vai(at+k)}});
 let px=null,s0=0,mov=0;t.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;s0=t.scrollLeft;mov=0});
 addEventListener('pointermove',e=>{if(px===null)return;mov=e.clientX-px;if(Math.abs(mov)>6){t.classList.add('pega');t.scrollLeft=s0-mov}});
 addEventListener('pointerup',()=>{if(px===null)return;px=null;if(t.classList.contains('pega')){t.classList.remove('pega');vai(at)}});
 cs.forEach((o,i)=>o.onclick=()=>{if(Math.abs(mov)>6){mov=0;return}if(i!==at){vai(i);return}cinema(L[i])})}

/* ---------- janelas ---------- */
const cine=$('#cinema'),visita=$('#visita');
function cinema([id,n,d]){const v=$('video',cine);v.poster=`midia/${id}.webp`;v.src=`midia/${id}.mp4`;$('h3',cine).textContent=n;$('p',cine).textContent=d;cine.showModal();v.play().catch(()=>{})}
cine.addEventListener('close',()=>{const v=$('video',cine);v.pause();v.removeAttribute('src');v.load()});
function abre(s){$('b',visita).textContent=`${s.nome}: ${s.neg}`;modo('pc');$('.quadro',visita).innerHTML=`<iframe src="demos/${s.id}/index.html" title="${s.neg}"></iframe>`;visita.showModal();document.documentElement.style.overflow='hidden'}
const modo=m=>{const q=$('.quadro',visita),f=$('iframe',q),era=q.classList.contains('cel');q.classList.toggle('cel',m==='cel');if(f&&era!==(m==='cel'))q.replaceChildren(Object.assign(document.createElement('iframe'),{src:f.src.split('#')[0],title:f.title}));$$('[data-modo]',visita).forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===m))};
$$('[data-modo]',visita).forEach(b=>b.onclick=()=>modo(b.dataset.modo));
visita.addEventListener('close',()=>{$('.quadro',visita).innerHTML='';document.documentElement.style.overflow=''});
$$('[data-fecha]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
[cine].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));

/* ---------- sites ---------- */
if($('.pilha'))$('.pilha').innerHTML=SITES.map((s,i)=>`<article class="site" style="--cor:${s.cor};--txt:${s.txt}"><div><h3>${s.nome}</h3><p class="nome">${s.neg}</p><ul>${s.itens.map(x=>`<li>${ic('ok')}${x}</li>`).join('')}</ul><button class="botao" data-abre="${i}">Abrir o site ${ic('dir')}</button><small>Site de demonstração</small></div><div class="telas"><button class="janela" data-abre="${i}" aria-label="Abrir o site ${s.nome}"><span><b></b><b></b><b></b></span><video data-src="midia/site-${s.id}.mp4" poster="midia/site-${s.id}.webp" muted loop playsinline></video></button><div class="fone" aria-hidden="true"><img src="midia/site-${s.id}-cel.webp" alt="" loading="lazy"></div></div></article>`).join('');
$$('[data-abre]').forEach(b=>b.onclick=()=>abre(SITES[b.dataset.abre]));

/* ---------- serviços ---------- */
if($('.servs'))$('.servs').innerHTML=SERV.map(([n,d,f],i)=>`<div class="serv${i?'':' abre'}"><button aria-expanded="${!i}" aria-controls="sv${i}">${n}${ic('mais')}</button><div id="sv${i}"><div><p>${d}</p><div class="fotos">${f.map(x=>`<img src="midia/${x}" alt="" loading="lazy">`).join('')}</div></div></div></div>`).join('');
$$('.serv>button').forEach(b=>b.onclick=()=>{const s=b.parentNode,era=s.classList.contains('abre');$$('.serv').forEach(o=>{o.classList.remove('abre');$('button',o).setAttribute('aria-expanded','false')});if(!era){s.classList.add('abre');b.setAttribute('aria-expanded','true')}});

/* ---------- símbolo da SurgiLar: as fitas se desenham com a rolagem ---------- */
const FITAS=[['M150 470L300 425L545 380',190,[['#463F43','M110 455L220 384C330 386 430 366 535 374C530 410 470 440 420 465L110 470Z'],['#564B52','M110 449C200 455 300 440 410 436L430 460L318 496C308 478 230 492 168 498C125 497 100 480 110 449Z']]],
 ['M560 20L420 150L200 270L60 350L60 450L150 510',240,[['#F8CC71','M545 10C565 45 572 70 566 100C555 180 500 215 420 262C350 303 280 340 220 382C165 420 120 455 124 482C127 497 140 497 148 502C60 510 8 470 8 365C8 297 74 257 152 217C278 160 404 95 545 10Z'],['#CC9931','M545 10C535 80 450 155 350 205C280 240 230 262 180 292C90 340 50 375 56 440C58 460 62 478 68 491C30 470 8 430 8 365C8 297 74 257 152 217C278 160 404 95 545 10Z']]],
 ['M590 385L520 460L340 540L240 640L270 750L400 850',230,[['#998386','M527 374C585 390 605 420 597 455C585 505 510 540 430 583C370 615 330 640 322 680C315 740 345 800 395 840C290 810 209 740 209 645C209 560 270 510 340 472C410 437 480 410 527 374Z'],['#685A5C','M527 374C550 379 562 386 570 395C572 430 545 440 500 464C430 497 360 530 320 565C270 610 255 650 257 700C260 745 280 780 305 802C240 765 209 715 209 645C209 560 270 510 340 472C410 437 480 410 527 374Z'],['#463F43','M328 652C290 690 283 730 290 765C295 782 305 798 318 808C340 820 370 832 395 840C345 800 315 740 322 680C323 668 325 660 328 652Z']]]];
const fitas=$('.fitas')||document.createElement('div');fitas.innerHTML=FITAS.map(([l,w,f],i)=>`<mask id="mf${i}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="740" height="980"><path d="${l}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.05"/></mask><g mask="url(#mf${i})">${f.map(([c,p])=>`<path fill="${c}" d="${p}"/>`).join('')}</g>`).join('');
const riscos=$$('mask path',fitas);

/* ---------- agenda: o cliente marca de um lado, a empresa vê do outro ---------- */
const DIAS=['Seg','Ter','Qua','Qui','Sex'],HORAS=['9h','10h','11h','14h','15h','16h'];
let marcados=[{d:0,h:0,n:'Nina',s:'Avaliação'},{d:0,h:3,n:'Paulo',s:'Retorno'},{d:1,h:1,n:'Lia',s:'Retorno'},{d:2,h:4,n:'Caio',s:'Avaliação'},{d:3,h:2,n:'Rita',s:'Avaliação'},{d:4,h:0,n:'Davi',s:'Retorno'}],dia=1,hora=-1,serv='Avaliação',novo=null;
const ag=$('.agenda');
if(ag){
 ag.innerHTML=`<div class="ag-fone"><p class="ag-tit">O cliente marca</p><div class="ag-ops" data-g="s"></div><div class="ag-ops dias" data-g="d"></div><div class="ag-ops horas" data-g="h"></div><label for="ag-nome">Nome<input id="ag-nome" type="text" maxlength="14" autocomplete="off" placeholder="Ex.: Ana"></label><button class="botao" type="button" id="ag-ok">Marcar horário</button><p class="ag-aviso" role="status"></p></div>
 <div class="ag-tela"><header><p class="ag-tit">A empresa vê na hora</p><p class="ag-conta"></p></header><div class="ag-grade"></div><p class="ag-dica">Toque num horário marcado para cancelar. Nomes de exemplo.</p></div>`;
 const livre=(d,h)=>!marcados.some(m=>m.d===d&&m.h===h),bot=(v,t,on,dis)=>`<button type="button" data-v="${v}" aria-pressed="${on}"${dis?' disabled':''}>${t}</button>`;
 const pinta=()=>{
  $('[data-g=s]',ag).innerHTML=['Avaliação','Retorno'].map(x=>bot(x,x,x===serv)).join('');
  $('[data-g=d]',ag).innerHTML=DIAS.map((x,i)=>bot(i,x,i===dia)).join('');
  $('[data-g=h]',ag).innerHTML=HORAS.map((x,i)=>bot(i,x,i===hora,!livre(dia,i))).join('');
  const g=$('.ag-grade',ag);g.innerHTML='<span></span>'+DIAS.map((d,i)=>`<b class="${i===dia?'hoje':''}">${d}</b>`).join('')+HORAS.map((h,k)=>`<i>${h}</i>`+DIAS.map((d,i)=>{const m=marcados.find(m=>m.d===i&&m.h===k);return m?`<button type="button" data-c="${i}-${k}" class="${m===novo?'novo':''} ${m.s==='Retorno'?'ret':''}"><strong></strong><small>${m.s}</small></button>`:'<em></em>'}).join('')).join('');
  $$('[data-c]',g).forEach(b=>{const[d,h]=b.dataset.c.split('-').map(Number),m=marcados.find(m=>m.d===d&&m.h===h);$('strong',b).textContent=m.n;b.setAttribute('aria-label',`Cancelar ${m.n}, ${DIAS[d]} às ${HORAS[h]}`)});
  $('.ag-conta',ag).textContent=`${marcados.length} horários na semana`};
 const diz=t=>$('.ag-aviso',ag).textContent=t;
 ag.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const grupo=b.parentNode.dataset.g;
  if(grupo){const v=b.dataset.v;if(grupo==='s')serv=v;if(grupo==='d'){dia=+v;hora=-1}if(grupo==='h')hora=+v;pinta();$(`[data-g=${grupo}] [data-v="${v}"]`,ag).focus({preventScroll:true});diz('')}
  else if(b.dataset.c){const[d,h]=b.dataset.c.split('-').map(Number),m=marcados.find(m=>m.d===d&&m.h===h);marcados=marcados.filter(x=>x!==m);pinta();diz(`Horário de ${m.n} cancelado. Ficou livre de novo.`)}
  else if(b.id==='ag-ok'){if(hora<0){diz('Escolha um horário livre.');return}const n=$('#ag-nome').value.trim()||'Você';novo={d:dia,h:hora,n,s:serv};marcados.push(novo);diz(`Pronto, ${n}: ${DIAS[dia]} às ${HORAS[hora]}.`);hora=-1;pinta()}});
 pinta();
}

/* ---------- funil do CRM ---------- */
const ETAPAS=['Novo contato','Proposta','Aguardando','Fechado'],real=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
let NEG=[{n:'Padaria da esquina',v:1200,e:0},{n:'Oficina do bairro',v:2400,e:0},{n:'Clínica exemplo',v:3800,e:1},{n:'Loja de roupas',v:1900,e:1},{n:'Escritório exemplo',v:5200,e:2},{n:'Pet shop exemplo',v:1500,e:3}];
const funil=$('.funil');
function crm(){funil.innerHTML=ETAPAS.map((e,i)=>{const l=NEG.filter(n=>n.e===i);return`<div class="col" data-e="${i}"><h4>${e}<span>${real(l.reduce((s,n)=>s+n.v,0))}</span></h4>${l.map(n=>`<div class="neg" data-n="${NEG.indexOf(n)}"><b>${n.n}</b><div>${real(n.v)}<button aria-label="${i<3?`Mover ${n.n} para ${ETAPAS[i+1]}`:`Voltar ${n.n} para ${ETAPAS[0]}`}">${ic(i<3?'dir':'esq')}</button></div></div>`).join('')}</div>`}).join('')}
crm();
const move=(i,e)=>{const n=NEG.splice(i,1)[0];n.e=e;NEG.push(n);crm()};
funil.addEventListener('click',e=>{const b=e.target.closest('.neg button');if(!b)return;const i=+b.closest('.neg').dataset.n,q=(NEG[i].e+1)%4;move(i,q);const f=$$('.neg button',funil).pop&&$(`.neg[data-n="${NEG.length-1}"] button`,funil);if(f)f.focus({preventScroll:true})});
let arr=null;funil.addEventListener('pointerdown',e=>{const c=e.target.closest('.neg');if(!c||e.target.closest('button')||e.pointerType==='touch')return;arr={c,x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId)});
funil.addEventListener('pointermove',e=>{if(!arr)return;const{c,x,y}=arr;c.classList.add('voa');c.style.transform=`translate(${e.clientX-x}px,${e.clientY-y}px) rotate(3deg)`;c.style.pointerEvents='none';const a=document.elementFromPoint(e.clientX,e.clientY)?.closest('.col');$$('.col',funil).forEach(k=>k.classList.toggle('alvo',k===a));arr.a=a});
const solta=()=>{if(!arr)return;const{c,a}=arr;arr=null;if(a)move(+c.dataset.n,+a.dataset.e);else crm()};funil.addEventListener('pointerup',solta);funil.addEventListener('pointercancel',solta);

/* ---------- planilha ---------- */
const SEM=[[4200,2900],[3800,3100],[5100,2700],[4600,3900]];
if($('.caixa')){
$('.caixa tbody').innerHTML=SEM.map((s,i)=>`<tr><td>${i+1}ª</td>${s.map((v,k)=>`<td><input id="p${i}${k}" inputmode="numeric" value="${v}" aria-label="${k?'Saiu':'Entrou'} na semana ${i+1}"></td>`).join('')}<td></td></tr>`).join('');
$('.barras').innerHTML=SEM.map((_,i)=>`<div><b></b><b></b><span>${i+1}ª</span></div>`).join('');
function conta(){const v=SEM.map((_,i)=>[0,1].map(k=>Math.min(999999,+$(`#p${i}${k}`).value.replace(/\D/g,'')||0))),mx=Math.max(1,...v.flat());$$('.caixa tbody tr').forEach((r,i)=>r.lastElementChild.textContent=real(v[i][0]-v[i][1]));$('.saldo output').textContent=real(v.reduce((s,[a,b])=>s+a-b,0));$$('.barras>div').forEach((d,i)=>[...d.children].slice(0,2).forEach((b,k)=>b.style.height=v[i][k]/mx*100+'%'))}
$('.caixa table').addEventListener('input',conta);conta()}

/* ---------- contato ---------- */
$('.opcoes').innerHTML=['Site','Sistema','Vídeo','Redes sociais','CRM ou planilha'].map((o,i)=>`<label><input type="checkbox" id="o${i}" value="${o}"><span>${o}</span></label>`).join('');
const pedido=$('#pedido');
function mensagem(){const g=i=>$(i).value.trim(),op=$$('.opcoes input:checked').map(o=>o.value.replace(/^[A-Z](?!RM)/,c=>c.toLowerCase()));
 return [`Oi! ${g('#f-nome')?`Aqui é ${g('#f-nome')}. `:''}Vi o portfólio da GL12.`,g('#f-empresa')&&`Minha empresa: ${g('#f-empresa')}.`,op.length&&`Preciso de: ${op.join(', ')}.`,g('#f-mais'),'Podem me passar um orçamento?'].filter(Boolean).join('\n')}
const zapForm=$('#zap-form'),poeZap=()=>zapForm.href=linkZap(mensagem());pedido.addEventListener('input',poeZap);zapForm.addEventListener('click',poeZap);poeZap();
$('#copiar').addEventListener('click',async()=>{const txt=mensagem(),av=$('.aviso');
 try{await navigator.clipboard.writeText(txt);av.textContent='Mensagem copiada. Agora é só colar onde preferir.'}catch{$('#f-mais').value=txt;$('#f-mais').focus();$('#f-mais').select();av.textContent='Não deu para copiar sozinho. A mensagem está no campo acima, é só copiar.'}});
pedido.addEventListener('submit',e=>e.preventDefault());

/* ---------- assinatura ---------- */
fetch('marca/pos.json').then(r=>r.json()).then(p=>{const E=p.letras,tot=E.at(-1)[1]-E[0][0];$('.letras').innerHTML=E.map(([a,b],i)=>`<img src="marca/l${i}.png" alt="" style="--i:${i};width:${(b-a+16)/(tot+16)*100}%;margin-left:${i?((a-E[i-1][1]-16)/(tot+16)*100):0}%">`).join('')});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){e[0].target.classList.add('visto');o.disconnect()}},{threshold:.35}).observe($('.assina'));

/* ---------- vídeos soltos: só tocam quando aparecem ---------- */
const olho=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:s})=>{if(s&&!calmo){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'120px'});
$$('.chip video,#mural video,.janela video').forEach(v=>olho.observe(v));

/* ---------- rolagem: cada seção recebe --p de 0 a 1 ---------- */
const rola=$$('[data-rola]').map(el=>({el,p:0})),passa=$('#processo'),sec=$$('main>section');
const zap=$('#zap');
function quadro(){const h=innerHeight;for(const r of rola){const b=r.el.getBoundingClientRect();if(b.bottom<-h||b.top>h*2)continue;const p=calmo?1:lim(-b.top/Math.max(1,b.height-h));r.p+=(p-r.p)*(Math.abs(p-r.p)<.0005?1:.16);if(r.v!==r.p){r.v=r.p;r.el.style.setProperty('--p',r.p.toFixed(4))}if(r.el.id==='topo')window.pTopo=r.p}
 const b=passa?passa.getBoundingClientRect():{top:1e9};if(b.top<h&&b.bottom>0)passa.style.setProperty('--p',calmo?1:lim((h-b.top)/(b.height+h*.2)).toFixed(3));
 const f=fitas.getBoundingClientRect();if(f.top<h&&f.bottom>-200){const k=calmo?1:lim((h*.98-f.top)/(h*.62));riscos.forEach((r,i)=>{const q=lim(k*2.1-[.55,0,1][i]);r.style.strokeDashoffset=1.05*(1-q)})}
 const atual=sec.findLast(s=>s.getBoundingClientRect().top<h*.5);document.documentElement.style.setProperty('--marca',atual?.id==='consulting'?'#E8322F':'#0B4AFD');
 if(atual&&atual.id!==zap.sec){zap.sec=atual.id;zap.classList.toggle('some',atual.id==='contato');zap.href=linkZap(atual.id==='consulting'?'Oi! Vi a parte da GL12 Consulting no portfólio e quero organizar minha empresa.':'Oi! Vi o portfólio da GL12 e quero um orçamento.')}
 requestAnimationFrame(quadro)}
quadro();
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const d=$(a.getAttribute('href'));if(!d)return;e.preventDefault();d.scrollIntoView({behavior:calmo?'auto':'smooth'});if(d.id==='consulting'&&!calmo){const y=$('.cons',d).getBoundingClientRect().top+scrollY-70;scrollTo({top:y,behavior:'smooth'})}}));
