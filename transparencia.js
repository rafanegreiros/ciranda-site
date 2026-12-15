/* Prestação de contas: lê a planilha (CSV) e desenha o painel.
   Formato da planilha: docs/06-planilha-prestacao-de-contas.md */
(() => {
  // Na publicação: colar aqui o link CSV da aba "Painel" publicada no Google Planilhas.
  const PLANILHA_CSV = '';
  const LOCAL = 'dados/painel.csv';
  const EXEMPLO = 'dados/painel-exemplo.csv';

  const CORES = { PIX: 'var(--roxo)', 'Transferência': 'var(--verde)', 'Cartão': 'var(--laranja)' };
  const corDe = (canal, i) => CORES[canal] || ['var(--roxo)', 'var(--laranja)', 'var(--verde)', '#b49ad1'][i % 4];
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  const $ = (s) => document.querySelector(`[data-pc="${s}"]`);
  const $$ = (s) => document.querySelectorAll(`[data-pc="${s}"]`);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const num = (t) => Number(String(t || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0;

  // CSV simples, com suporte a campos entre aspas
  const lerCSV = (txt) => {
    const linhas = []; let campo = '', linha = [], aspas = false;
    for (let i = 0; i < txt.length; i += 1) {
      const c = txt[i];
      if (aspas) { if (c === '"' && txt[i + 1] === '"') { campo += '"'; i += 1; } else if (c === '"') aspas = false; else campo += c; }
      else if (c === '"') aspas = true;
      else if (c === ',') { linha.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i += 1; linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
      else campo += c;
    }
    if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
    const [cab, ...resto] = linhas.filter((l) => l.some((x) => x.trim()));
    const k = cab.map((h) => h.trim().toLowerCase());
    return resto.map((l) => Object.fromEntries(k.map((h, i) => [h, (l[i] || '').trim()])));
  };

  const desenhar = (linhas, exemplo) => {
    const info = Object.fromEntries(linhas.filter((l) => l.tipo === 'info').map((l) => [l.nome, l.valor]));
    const entradas = linhas.filter((l) => l.tipo === 'entrada' && num(l.valor) > 0);
    const saidas = linhas.filter((l) => l.tipo === 'saida' && (num(l.valor) > 0 || num(l.orcado) > 0));
    const ano = info.ano || String(new Date().getFullYear());
    $$('ano').forEach((el) => { el.textContent = ano; });
    $('aviso-exemplo').hidden = !exemplo;

    // selo de atualização
    const selo = $('selo');
    if (info.atualizado_em) {
      const [a, m, d] = info.atualizado_em.split('-');
      selo.textContent = `Atualizado em ${d}/${m}/${a}${info.responsavel ? ` por ${info.responsavel}` : ''}`;
      selo.hidden = false;
    } else selo.hidden = true;

    const temDados = entradas.length || saidas.length;
    $('vazio').hidden = !!temDados;
    $('conteudo').hidden = !temDados;
    if (!temDados) return;

    // números principais
    const total = entradas.reduce((s, l) => s + num(l.valor), 0);
    const qtd = entradas.reduce((s, l) => s + num(l.qtd), 0);
    const gasto = saidas.reduce((s, l) => s + num(l.valor), 0);
    $('arrecadado').textContent = reais(total);
    $('doacoes').textContent = qtd.toLocaleString('pt-BR');
    $('investido').textContent = reais(gasto);

    // canais, na ordem do que mais arrecadou
    const porCanal = {};
    entradas.forEach((l) => { porCanal[l.nome] = (porCanal[l.nome] || 0) + num(l.valor); });
    const canais = Object.keys(porCanal).sort((a, b) => porCanal[b] - porCanal[a]);
    const cor = Object.fromEntries(canais.map((c, i) => [c, corDe(c, i)]));
    $('legenda').innerHTML = canais.map((c) => `<li><i style="--c:${cor[c]}"></i>${esc(c)}</li>`).join('');
    $('canais').innerHTML = canais.map((c) => {
      const pct = total ? Math.round((porCanal[c] / total) * 100) : 0;
      return `<div class="pc-canal"><div class="pc-canal__topo"><span class="pc-canal__nome"><i style="--c:${cor[c]}"></i>${esc(c)}</span>`
        + `<span class="pc-canal__valor">${esc(reais(porCanal[c]))} · ${pct}%</span></div>`
        + `<div class="pc-trilho"><span style="width:${pct}%;--c:${cor[c]}"></span></div></div>`;
    }).join('');

    // colunas por mês (os 12 meses do ano; meses sem lançamento ficam tracejados)
    const porMes = MESES.map(() => ({}));
    entradas.forEach((l) => {
      const m = Number((l.mes || '').split('-')[1]) - 1;
      if (m >= 0 && m < 12) porMes[m][l.nome] = (porMes[m][l.nome] || 0) + num(l.valor);
    });
    const somaMes = porMes.map((m) => Object.values(m).reduce((s, v) => s + v, 0));
    const maior = Math.max(...somaMes, 1);
    const meses = $('meses');
    meses.setAttribute('aria-label', `Entradas por mês em ${ano}: ` + somaMes.map((v, i) => `${MESES[i]} ${reais(v)}`).join(', '));
    meses.innerHTML = porMes.map((m, i) => {
      if (!somaMes[i]) return `<div class="pc-mes"><div class="pc-mes__vazio"></div><span class="pc-mes__rot">${MESES[i]}</span></div>`;
      const fatias = canais.filter((c) => m[c]).map((c) => `<span style="height:${(m[c] / somaMes[i]) * 100}%;--c:${cor[c]};animation-delay:${i * 50}ms" title="${esc(c)}: ${esc(reais(m[c]))}"></span>`).join('');
      return `<div class="pc-mes" title="${MESES[i]}: ${esc(reais(somaMes[i]))}"><div style="flex:1;display:flex;align-items:flex-end"><div class="pc-mes__col" style="height:${(somaMes[i] / maior) * 100}%;width:100%">${fatias}</div></div><span class="pc-mes__rot">${MESES[i]}</span></div>`;
    }).join('');

    // para onde foi: gasto x orçado
    $('saidas').innerHTML = saidas.map((l) => {
      const v = num(l.valor), o = num(l.orcado);
      const pct = o ? Math.min(100, Math.round((v / o) * 100)) : 100;
      const txt = o ? `<strong>${esc(reais(v))}</strong> de ${esc(reais(o))} orçados` : `<strong>${esc(reais(v))}</strong>`;
      return `<li><div class="pc-saida__topo"><span class="pc-saida__nome">${esc(l.nome)}</span><span class="pc-saida__valor">${txt}</span></div>`
        + `<div class="pc-trilho"><span style="width:${pct}%;--c:var(--verde)"></span></div></li>`;
    }).join('');
  };

  const carregar = () => {
    const exemplo = location.hash === '#exemplo';
    const fonte = exemplo ? EXEMPLO : (PLANILHA_CSV || LOCAL);
    fetch(fonte, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((txt) => desenhar(lerCSV(txt), exemplo))
      .catch(() => desenhar([], false));
  };
  carregar();
  window.addEventListener('hashchange', () => { if (location.hash === '#exemplo' || location.hash === '#painel' || !location.hash) carregar(); });

  // menu do celular (mesmo comportamento da página inicial)
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const abrirMenu = (abrir) => {
    nav.classList.toggle('is-open', abrir);
    document.body.classList.toggle('menu-aberto', abrir);
    toggle.setAttribute('aria-expanded', String(abrir));
    toggle.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => abrirMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => abrirMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { abrirMenu(false); toggle.focus(); } });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (m) => { if (m.matches) abrirMenu(false); });

  // copiar CNPJ e ano do rodapé
  document.querySelectorAll('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    const alvo = document.querySelector(b.dataset.copiar);
    try { await navigator.clipboard.writeText(alvo.textContent.trim()); } catch (e) { return; }
    const rot = b.querySelector('span'); const antes = rot.textContent;
    b.classList.add('is-copiado'); rot.textContent = 'Copiado!';
    setTimeout(() => { b.classList.remove('is-copiado'); rot.textContent = antes; }, 2200);
  }));
  document.querySelectorAll('[data-ano-atual]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
