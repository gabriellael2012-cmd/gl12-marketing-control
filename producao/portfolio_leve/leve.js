{
// Interações só da versão curta: abas dos sites, troca de carrossel e vídeo de apresentação.
const abas=$('.abas'),mostra=$('.mostra'),secao=$('#sites');
const cartao=i=>{const s=SITES[i];return`<article class="site" id="painel-site" role="tabpanel"><div><h3>${s.nome}</h3><p class="nome">${s.neg}</p><ul>${s.itens.map(x=>`<li>${ic('ok')}${x}</li>`).join('')}</ul><button class="botao" type="button">Abrir o site ${ic('dir')}</button><small>Site de demonstração</small></div><div class="telas"><button class="janela" type="button" aria-label="Abrir o site ${s.nome}"><span><b></b><b></b><b></b></span><video data-src="midia/site-${s.id}.mp4" poster="midia/site-${s.id}.webp" muted loop playsinline></video></button><div class="fone" aria-hidden="true"><img src="midia/site-${s.id}-cel.webp" alt="" loading="lazy"></div></div></article>`};
function escolhe(i,foco){$$('video',mostra).forEach(v=>olho.unobserve(v));secao.style.setProperty('--cor',SITES[i].cor);secao.style.setProperty('--txt',SITES[i].txt);mostra.innerHTML=cartao(i);$$('video',mostra).forEach(v=>olho.observe(v));$$('.botao,.janela',mostra).forEach(b=>b.onclick=()=>abre(SITES[i]));
 $$('button',abas).forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;if(foco&&k===i)b.focus({preventScroll:true})})}
abas.innerHTML=SITES.map(s=>`<button type="button" role="tab" aria-controls="painel-site">${s.nome}</button>`).join('');
$$('button',abas).forEach((b,i)=>{b.onclick=()=>escolhe(i);b.onkeydown=e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();escolhe((i+k+SITES.length)%SITES.length,true)}}});
escolhe(0);
$$('.troca-marca button').forEach(b=>b.onclick=()=>{const q=b.dataset.q;$('#videos').dataset.qual=q;$$('.troca-marca button').forEach(o=>o.setAttribute('aria-pressed',o===b));$$('#videos .carrossel').forEach(c=>{c.hidden=c.dataset.lista!==q;if(!c.hidden)c.inicia()})});
$('#conheca').onclick=()=>cinema(['apresentacao','Quem é a GL12','Site, sistema, vídeo e redes, contados pelo nosso mascote.']);
}
