// Formulário de demonstração: valida, resume e não envia nada.
const NOMES = {
  nome: 'Nome', email: 'E-mail', telefone: 'Telefone', cidade: 'Cidade da obra', tipo: 'O que precisa',
  area: 'Tamanho', terreno: 'Tem terreno', mensagem: 'Mensagem',
};

const REGRAS = {
  nome: (v) => (v.trim().length < 2 ? 'Escreva o seu nome.' : ''),
  email: (v) => (!v.trim() ? 'Escreva o seu e-mail.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Confira o e-mail. Exemplo: nome@site.com'),
  telefone: (v) => { const n = v.replace(/\D/g, '').length; return n && (n < 10 || n > 13) ? 'Use o DDD e o número.' : ''; },
  cidade: (v) => (v.trim().length < 2 ? 'Diga em que cidade fica a obra.' : ''),
  tipo: (v) => (v ? '' : 'Escolha uma opção da lista.'),
  area: (v) => (v.trim() && !/^\d{1,5}$/.test(v.trim()) ? 'Use só números, como 180.' : ''),
  terreno: (v) => (v ? '' : 'Marque uma das três opções.'),
  mensagem: (v) => (v.trim().length < 10 ? 'Conte um pouco mais, em uma ou duas frases.' : ''),
  aceite: (v) => (v ? '' : 'Marque para a gente poder responder.'),
};
const CAMPO_ERRO = { nome: 'e-nome', email: 'e-email', telefone: 'e-fone', cidade: 'e-cidade', tipo: 'e-tipo', area: 'e-area', terreno: 'e-terreno', mensagem: 'e-mensagem', aceite: 'e-aceite' };

export function ligarFormulario(form, aviso) {
  const resumoErros = form.querySelector('#erros'), enviado = document.getElementById('enviado'), resumo = document.getElementById('resumo');
  const valor = (n) => new FormData(form).get(n) || '';
  const controles = (n) => [...form.querySelectorAll(`[name="${n}"]`)];
  let tentou = false;

  function validar(nome) {
    const texto = REGRAS[nome](valor(nome));
    document.getElementById(CAMPO_ERRO[nome]).textContent = texto;
    controles(nome).forEach((c) => (texto ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid')));
    if (nome === 'terreno') form.querySelector('.escolha').classList.toggle('invalido', !!texto);
    return texto;
  }

  form.addEventListener('input', (e) => { if (tentou && REGRAS[e.target.name]) validar(e.target.name); });
  form.addEventListener('focusout', (e) => { if (REGRAS[e.target.name] && e.target.value && e.target.type !== 'radio' && e.target.type !== 'checkbox') validar(e.target.name); });

  form.addEventListener('submit', (e) => {
    e.preventDefault(); tentou = true;
    const falhas = Object.keys(REGRAS).map((n) => [n, validar(n)]).filter(([, t]) => t);
    const lista = resumoErros.querySelector('ul');
    lista.replaceChildren(...falhas.map(([n, t]) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = `#${controles(n)[0].id}`; a.textContent = t;
      a.addEventListener('click', (ev) => { ev.preventDefault(); controles(n)[0].focus(); });
      li.append(a); return li;
    }));
    resumoErros.hidden = !falhas.length;
    if (falhas.length) { resumoErros.focus(); return; }
    resumo.replaceChildren(...Object.entries(NOMES).filter(([n]) => valor(n).trim()).map(([n, rotulo]) => {
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = rotulo; dd.textContent = n === 'area' ? `${valor(n)} m²` : valor(n);
      div.append(dt, dd); return div;
    }));
    form.hidden = true; enviado.hidden = false; enviado.focus();
    enviado.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    aviso.textContent = 'Demonstração: a mensagem não foi enviada';
  });

  document.getElementById('editar').addEventListener('click', () => { enviado.hidden = true; form.hidden = false; form.querySelector('#f-nome').focus(); });
}
