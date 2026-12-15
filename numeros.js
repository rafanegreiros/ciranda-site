/* Números do site · Ciranda para o Amanhã
   Todo número marcado com data-num="chave" no HTML é preenchido a partir de uma planilha.
   - PLANILHA_CSV vazio: lê dados/numeros.csv (arquivo local).
   - PLANILHA_CSV preenchido: lê a aba "Números do site" da planilha Google publicada como CSV.
   Se nada carregar, ficam os números escritos no próprio HTML. O site nunca mostra lacuna. */
(() => {
  const PLANILHA_CSV = ''; // ex.: 'https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv'
  // o CSV local fica ao lado deste script: funciona em qualquer página (inclusive /vaquinha/...)
  const local = new URL('dados/numeros.csv', document.currentScript ? document.currentScript.src : location.href).href;
  const fonte = PLANILHA_CSV || local;

  // lê CSV simples (aceita campos entre aspas)
  const lerCSV = (txt) => txt.trim().split(/\r?\n/).slice(1).map((linha) => {
    const cols = []; let atual = '', aspas = false;
    for (const ch of linha) {
      if (ch === '"') aspas = !aspas;
      else if (ch === ',' && !aspas) { cols.push(atual); atual = ''; }
      else atual += ch;
    }
    cols.push(atual);
    return cols.map((c) => c.trim());
  });

  const formatar = (chave, valor) => {
    const digitos = String(valor).replace(/\D/g, ''); // contagens: só inteiros (aceita 1.443, 1,443 ou 1443)
    const n = digitos ? Number(digitos) : NaN;
    if (!Number.isFinite(n)) return null;          // valor inválido: mantém o do HTML
    return chave === 'ano' ? String(n) : n.toLocaleString('pt-BR');
  };

  // anos de Ciranda: calculado pelo ano atual, não precisa de planilha
  document.querySelectorAll('[data-num="anos"]').forEach((el) => { el.textContent = String(new Date().getFullYear() - 2016); });

  fetch(fonte, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((txt) => {
      const dados = Object.fromEntries(lerCSV(txt).filter((c) => c[0]).map((c) => [c[0].toLowerCase(), c[1]]));
      document.querySelectorAll('[data-num]').forEach((el) => {
        const chave = el.dataset.num;
        if (chave === 'anos' || !(chave in dados)) return;
        const texto = formatar(chave, dados[chave]);
        if (texto) el.textContent = texto;
      });
    })
    .catch(() => { /* sem planilha: seguem os números do HTML */ });
})();
