// Mapa esquemático de um bairro inventado, no estilo de uma planta de situação.
export function desenharMapa(svg) {
  let s = 48271;
  const r = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const partes = ['<rect width="480" height="560" fill="#eceeec"/>', '<g transform="rotate(-14 240 280)">'];
  // quadras: colunas e linhas com ruas entre elas
  const cols = [[-110, 78], [-14, 104], [108, 96], [230, 118], [374, 96], [488, 90]];
  const lins = [[-70, 96], [44, 84], [146, 122], [292, 92], [402, 100], [520, 90]];
  cols.forEach(([x, w], i) => lins.forEach(([y, h], j) => {
    if (i === 2 && j === 2) {
      partes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#a9bd8f"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="20" fill="#eceeec"/>`);
      for (let k = 0; k < 13; k++) { const a = k * 0.483; partes.push(`<circle cx="${(x + w / 2 + Math.cos(a) * 38 * (1 + (k % 2) * .1)).toFixed(1)}" cy="${(y + h / 2 + Math.sin(a) * 48).toFixed(1)}" r="${(6 + r() * 4).toFixed(1)}" fill="${k % 4 ? '#5f7d4a' : '#d6468f'}"/>`); }
      return;
    }
    let px = x;
    while (px < x + w - 8) {
      const pw = Math.min(x + w - px, 20 + r() * 22);
      [0, 1].forEach((k) => {
        const ph = h * (0.28 + r() * 0.16), py = k ? y + h - ph : y;
        const nosso = i === 3 && j === 2 && k === 0 && px === x;
        partes.push(`<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${(nosso ? 46 : pw - 3).toFixed(1)}" height="${(nosso ? 40 : ph).toFixed(1)}" fill="${nosso ? '#b80f62' : r() > 0.72 ? '#8b9693' : '#b7bebb'}"/>`);
        if (nosso) px += 46 - pw;
      });
      px += pw;
    }
  }));
  // rio
  partes.push('<path d="M-140 512 C 40 478 120 540 260 502 S 480 470 640 500 L 640 552 C 480 520 400 548 270 556 S 40 532 -140 566 Z" fill="#8fbcc4"/>');
  partes.push('</g>');
  // marcador: dois apoios e uma laje, como a marca
  partes.push('<g transform="translate(206 56)"><rect width="172" height="62" fill="#1b2327"/><path d="M12 61l9 40 19-40z" fill="#1b2327"/><text x="16" y="27" fill="#fff" font-size="17" font-weight="650">Vão Livre</text><text x="16" y="47" fill="#d9dddb" font-size="14">Ponto inventado</text></g>');
  const rua = (t, x, y, a) => `<text x="${x}" y="${y}" transform="rotate(${a} ${x} ${y})" fill="#465156" font-size="13">${t}</text>`;
  partes.push('<g transform="rotate(-14 240 280)">', rua('Rua de Exemplo', 116, 283, 0), rua('Rio Ilustrativo', 150, 533, -3), '<g transform="translate(222 300) rotate(90)"><text fill="#465156" font-size="13">Travessa Fictícia</text></g>', '</g>');
  partes.push('<g transform="translate(440 508)"><circle r="19" fill="#eceeec" stroke="#1b2327" stroke-width="2"/><path d="M0 -14l6 20h-12z" fill="#1b2327"/><text y="36" text-anchor="middle" font-size="13" font-weight="650" fill="#1b2327">N</text></g>');
  svg.innerHTML = partes.join('');
}
