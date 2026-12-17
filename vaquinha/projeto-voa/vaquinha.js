/* Vaquinha · Projeto VOA
   O valor arrecadado vem de dados/vaquinha.csv (depois, de uma planilha publicada).
   #exemplo mostra valores fictícios, sinalizados com uma faixa. */
(() => {
  const PLANILHA_CSV = ''; // na publicação: link CSV da aba da vaquinha
  const META = 160000;

  const $ = (s) => document.querySelector(`[data-vq="${s}"]`);
  const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const inteiro = (t) => Number(String(t || '').replace(/\D/g, '')) || 0;

  const mostrar = (dados, exemplo) => {
    const arrecadado = Math.min(inteiro(dados.arrecadado), META);
    const apoiadores = inteiro(dados.apoiadores);
    $('aviso-exemplo').hidden = !exemplo;
    $('falta').textContent = reais(Math.max(0, META - arrecadado));
    $('arrecadado').textContent = reais(arrecadado);
    const pct = (arrecadado / META) * 100;
    requestAnimationFrame(() => { $('fill').style.width = `${pct}%`; });
    // a parte do empresário só fica cheia quando a vaquinha bate a meta
    $('seg-empresario').classList.toggle('is-liberado', arrecadado >= META);
    $('barra-rotulo').setAttribute('aria-label', `Recursos do Projeto VOA: ${reais(arrecadado)} de R$ 160 mil arrecadados na vaquinha; ao bater a meta, R$ 200 mil de um empresário; e R$ 73 mil de outras receitas`);
    $('apoiadores').textContent = apoiadores
      ? `${apoiadores.toLocaleString('pt-BR')} ${apoiadores === 1 ? 'doação recebida' : 'doações recebidas'}.`
      : 'Seja uma das primeiras pessoas a girar com a gente.';
    if (dados.atualizado_em) {
      const [a, m, d] = dados.atualizado_em.split('-');
      $('atualizado').textContent = `Atualizado em ${d}/${m}/${a}.`;
    } else $('atualizado').textContent = '';
  };

  const carregar = () => {
    const exemplo = location.hash === '#exemplo';
    const fonte = exemplo ? 'dados/vaquinha-exemplo.csv' : (PLANILHA_CSV || 'dados/vaquinha.csv');
    fetch(fonte, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((txt) => {
        const dados = {};
        txt.trim().split(/\r?\n/).slice(1).forEach((l) => { const [k, v] = l.split(','); if (k) dados[k.trim()] = (v || '').trim(); });
        mostrar(dados, exemplo);
      })
      .catch(() => mostrar({}, false));
  };
  carregar();
  window.addEventListener('hashchange', () => { if (location.hash === '#exemplo' || location.hash === '#meta') carregar(); });

  // orçamento: cada linha ganha uma barrinha proporcional ao maior item do bloco, ao aparecer na tela
  const blocos = document.querySelectorAll('[data-orc]');
  const encher = (ul) => {
    const itens = [...ul.children];
    const maior = Math.max(...itens.map((li) => Number(li.dataset.v)));
    itens.forEach((li) => li.style.setProperty('--p', `${(Number(li.dataset.v) / maior) * 100}%`));
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { encher(e.target); io.unobserve(e.target); } }), { threshold: 0.3 });
    blocos.forEach((b) => io.observe(b));
  } else blocos.forEach(encher);

  document.addEventListener('click', (e) => { if (e.target.closest('a[aria-disabled="true"]')) e.preventDefault(); });

  // copiar a chave PIX (liga quando a chave real estiver no lugar)
  document.querySelectorAll('[data-copiar]').forEach((b) => {
    const alvo = document.querySelector(b.dataset.copiar);
    if (!alvo.classList.contains('vq-pendente')) b.disabled = false;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(alvo.dataset.texto || alvo.textContent.trim()); } catch (e) { return; }
      const antes = b.textContent; b.textContent = 'Copiado!';
      setTimeout(() => { b.textContent = antes; }, 2200);
    });
  });

  // botão flutuante do celular some quando a seção de doação aparece
  const flut = document.querySelector('.vq-flutuante');
  const doar = document.getElementById('doar');
  if (flut && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => flut.classList.toggle('is-escondido', e.isIntersecting), { threshold: 0.1 }).observe(doar);
  }

  // filme: a capa vira o player com som ao clicar
  const filme = document.querySelector('.vq-filme__video');
  const play = document.querySelector('.vq-filme__play');
  if (filme && play) {
    play.addEventListener('click', () => {
      play.hidden = true; filme.hidden = false;
      filme.play().catch(() => {});
      filme.focus();
    });
    // lê só a duração para mostrar na capa
    const v = document.createElement('video'); v.preload = 'metadata'; v.src = filme.getAttribute('src');
    v.addEventListener('loadedmetadata', () => {
      const t = Math.round(v.duration); $('filme-dur').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    });
  }

  document.querySelectorAll('[data-ano-atual]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
