/* Aplica o tema antes de desenhar a página (evita piscar claro→escuro).
   Arquivo separado (não inline) para a CSP de produção não precisar de 'unsafe-inline'. */
try {
  var t = localStorage.getItem('crm:theme') || 'system'
  if (t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark')
} catch (e) {}
