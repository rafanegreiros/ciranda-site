/* Ciranda para o Amanhã · hero animada no scroll */
(() => {
  const IMG_W = 1920, IMG_H = 1080;
  // Onde o logo fica dentro da foto (em fração da imagem): menor, com a base
  // logo acima da cabeça do menino de azul (que começa em ~44% da altura)
  const LOGO_BOX = { cx: 0.505, top: 0.085, w: 0.2 };
  // Foco da foto no recorte "cover": centro da roda
  const FOCUS = { x: 0.5, y: 0.7 };

  const stage = document.querySelector('.hero__stage');
  const logo = document.getElementById('heroLogo');
  const nav = document.getElementById('nav');
  const navBrand = document.querySelector('.nav__brand');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.style.setProperty('--focus-x', FOCUS.x * 100 + '%');
  document.documentElement.style.setProperty('--focus-y', FOCUS.y * 100 + '%');

  // Posiciona o logo nas coordenadas da foto, acompanhando o recorte object-fit: cover
  function placeLogo() {
    const vw = stage.clientWidth, vh = stage.clientHeight;
    const scale = Math.max(vw / IMG_W, vh / IMG_H);
    const rw = IMG_W * scale, rh = IMG_H * scale;
    const ox = (vw - rw) * FOCUS.x, oy = (vh - rh) * FOCUS.y;

    let w = LOGO_BOX.w * rw;
    w = Math.min(w, vw * 0.5, 420);           // no celular, não passa de 50% da largura
    w = Math.max(w, Math.min(180, vw * 0.45));
    const h = w * (754 / 800);
    const left = ox + LOGO_BOX.cx * rw - w / 2;
    let top = oy + LOGO_BOX.top * rh;
    top = Math.max(top, 84);                   // não encosta no menu

    Object.assign(logo.style, { width: w + 'px', left: left + 'px', top: top + 'px' });
  }
  placeLogo();
  window.addEventListener('resize', placeLogo);

  const solidNav = (on) => nav.classList.toggle('is-solid', on);

  // Menu do celular: abre/fecha o painel, fecha ao escolher um link ou apertar Esc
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

  // Como ajudar: abas (setas do teclado, links #doe/#voluntario/#empresas abrem a aba certa)
  const abas = [...document.querySelectorAll('.aba')];
  if (abas.length) {
    const abrirAba = (nome, foco) => {
      abas.forEach((a) => {
        const on = a.dataset.aba === nome;
        a.setAttribute('aria-selected', on);
        a.tabIndex = on ? 0 : -1;
        document.getElementById(a.getAttribute('aria-controls')).hidden = !on;
        if (on && foco) a.focus();
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    abas.forEach((a, i) => {
      a.addEventListener('click', () => abrirAba(a.dataset.aba));
      a.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) abrirAba(abas[(i + d + abas.length) % abas.length].dataset.aba, true);
      });
    });
    const irPara = (hash) => {
      const nome = hash.replace('#', '');
      if (!abas.some((a) => a.dataset.aba === nome)) return false;
      abrirAba(nome);
      document.getElementById('ajudar').scrollIntoView({ behavior: 'smooth' });
      return true;
    };
    document.querySelectorAll('a[href="#doe"], a[href="#voluntario"], a[href="#empresas"]').forEach((l) => {
      l.addEventListener('click', (e) => { if (irPara(l.getAttribute('href'))) e.preventDefault(); });
    });
    // link direto (ex.: site.org/#voluntario): espera os pinos medirem a página antes de rolar
    if (location.hash) window.addEventListener('load', () => setTimeout(() => irPara(location.hash), 300));
  }

  // Doe agora: "Todo mês" mostra a doação recorrente (Asaas); "Uma vez" mostra PIX e transferência
  const freqs = [...document.querySelectorAll('.freq__op')];
  freqs.forEach((b) => b.addEventListener('click', () => {
    freqs.forEach((o) => o.setAttribute('aria-checked', o === b));
    document.querySelectorAll('.doe__metodo').forEach((m) => { m.hidden = m.dataset.metodo !== b.dataset.freq; });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));
  const valores = [...document.querySelectorAll('.valor')];
  const assinar = document.querySelector('.btn--assinar');
  const escolherValor = (v) => {
    valores.forEach((o) => o.setAttribute('aria-checked', o === v));
    assinar.querySelector('span').textContent = v.dataset.valor === 'outro' ? 'Doar outro valor por mês' : `Doar R$ ${v.dataset.valor} por mês`;
    const link = v.dataset.link;
    assinar.classList.toggle('is-off', !link);
    assinar.setAttribute('aria-disabled', !link);
    assinar.href = link || '#doe';
    const pend = document.querySelector('.mensal__pendente');
    if (pend) pend.hidden = valores.every((o) => o.dataset.link);
  };
  valores.forEach((v) => v.addEventListener('click', () => escolherValor(v)));
  if (assinar) {
    assinar.addEventListener('click', (e) => { if (assinar.classList.contains('is-off')) e.preventDefault(); });
    escolherValor(valores.find((v) => v.getAttribute('aria-checked') === 'true') || valores[0]);
  }

  document.addEventListener('click', (e) => { const a = e.target.closest('a[aria-disabled="true"]'); if (a) e.preventDefault(); });

  // Ano do rodapé sempre atual
  document.querySelectorAll('[data-ano-atual]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // "Fale com a gente" das empresas já escolhe "Parceria" no formulário de contato
  document.querySelectorAll('a[data-assunto]').forEach((a) => a.addEventListener('click', () => {
    const sel = document.querySelector('form[data-form="contato"] select[name="assunto"]');
    if (sel) sel.value = a.dataset.assunto;
  }));

  // Botões "Copiar": só ficam ativos quando os dados reais da ONG estiverem no lugar
  document.querySelectorAll('[data-copiar]').forEach((b) => {
    const alvo = document.querySelector(b.dataset.copiar);
    if (!alvo.querySelector('.is-pendente') && !alvo.classList.contains('is-pendente')) b.disabled = false;
    b.addEventListener('click', async () => {
      const txt = alvo.tagName === 'DL'
        ? [...alvo.querySelectorAll('div')].map((d) => `${d.querySelector('dt').textContent}: ${d.querySelector('dd').textContent}`).join('\n')
        : (alvo.dataset.texto || alvo.textContent.trim());
      try { await navigator.clipboard.writeText(txt); } catch (e) { return; }
      const rot = b.querySelector('span'); const antes = rot.textContent;
      b.classList.add('is-copiado'); rot.textContent = 'Copiado!';
      setTimeout(() => { b.classList.remove('is-copiado'); rot.textContent = antes; }, 2200);
    });
  });

  // Formulários: validação simples. O envio por e-mail para a ONG entra na publicação.
  document.querySelectorAll('form[data-form]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      f.querySelectorAll('[required]').forEach((c) => {
        const vazio = c.type === 'checkbox' ? !c.checked : !c.value.trim();
        (c.type === 'checkbox' ? c.closest('.check') : c).classList.toggle('is-erro', vazio);
        if (vazio && ok) { c.focus(); ok = false; }
      });
      if (!ok) return;
      // TODO publicação: enviar para o e-mail da ONG (Formspree ou formulário da Hostinger)
      f.querySelectorAll('.campo, .check, button[type="submit"]').forEach((el) => { el.hidden = true; });
      f.querySelector('.form__ok').hidden = false;
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
    f.addEventListener('input', (e) => { (e.target.type === 'checkbox' ? e.target.closest('.check') : e.target).classList.remove('is-erro'); });
  });

  // Vozes da Ciranda: prévia sem som no hover (só com mouse) e vídeo completo em tela cheia no clique
  const modal = document.querySelector('.vozes__modal');
  if (modal) {
    const player = modal.querySelector('.vozes__player');
    const comMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    document.querySelectorAll('.voz__btn').forEach((btn) => {
      const li = btn.closest('.voz');
      const previa = btn.querySelector('video');
      if (comMouse && !reduce) {
        btn.addEventListener('mouseenter', () => {
          if (!previa.src) previa.src = previa.dataset.src;
          previa.play().then(() => li.classList.add('is-tocando')).catch(() => {});
        });
        btn.addEventListener('mouseleave', () => { previa.pause(); li.classList.remove('is-tocando'); });
      }
      btn.addEventListener('click', () => {
        previa.pause(); li.classList.remove('is-tocando');
        player.src = btn.dataset.video;
        player.setAttribute('aria-label', `Depoimento de ${btn.dataset.nome}`);
        modal.showModal();
        document.body.classList.add('video-aberto');
        player.play().catch(() => {});
      });
    });
    const fechar = () => modal.close();

    // Carrossel: rola pelo dedo, pelas setas, pelo teclado ou arrastando com o mouse.
    // A barra acende um traço por depoimento já visto.
    const lista = document.querySelector('.vozes__lista');
    const cards = [...lista.querySelectorAll('.voz')];
    const barra = document.querySelector('.vozes__barra');
    barra.innerHTML = cards.map(() => '<i></i>').join('');
    const tracos = [...barra.children];
    const prev = document.querySelector('.vozes__seta--prev');
    const next = document.querySelector('.vozes__seta--next');
    const atualizar = () => {
      const fimVisivel = lista.scrollLeft + lista.clientWidth;
      let vistos = 0;
      cards.forEach((c) => { if (c.offsetLeft + c.offsetWidth * 0.6 <= fimVisivel) vistos += 1; });
      tracos.forEach((t, i) => t.classList.toggle('on', i < vistos));
      prev.disabled = lista.scrollLeft < 8;
      next.disabled = fimVisivel > lista.scrollWidth - 8;
    };
    const passo = () => cards[0].offsetWidth + parseFloat(getComputedStyle(lista).columnGap || 16);
    prev.addEventListener('click', () => lista.scrollBy({ left: -passo() * 2, behavior: 'smooth' }));
    next.addEventListener('click', () => lista.scrollBy({ left: passo() * 2, behavior: 'smooth' }));
    lista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); lista.scrollBy({ left: passo(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); lista.scrollBy({ left: -passo(), behavior: 'smooth' }); }
    });
    lista.addEventListener('scroll', () => requestAnimationFrame(atualizar), { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();

    // arrastar com o mouse (no dedo, a rolagem nativa já faz isso)
    let arrasto = null;
    lista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arrasto = { x: e.clientX, left: lista.scrollLeft, moveu: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!arrasto) return;
      const dx = e.clientX - arrasto.x;
      if (Math.abs(dx) > 6 && !arrasto.moveu) { arrasto.moveu = true; lista.classList.add('is-arrastando'); }
      if (arrasto.moveu) lista.scrollLeft = arrasto.left - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!arrasto) return;
      const moveu = arrasto.moveu;
      arrasto = null;
      lista.classList.remove('is-arrastando');
      // depois de arrastar, o clique não abre o vídeo
      if (moveu) lista.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    });
    modal.querySelector('.vozes__fechar').addEventListener('click', fechar);
    modal.addEventListener('click', (e) => { if (e.target === modal) fechar(); });
    modal.addEventListener('close', () => { player.pause(); player.removeAttribute('src'); player.load(); document.body.classList.remove('video-aberto'); });
  }

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    document.body.classList.add('is-static');
    const io = new IntersectionObserver(([e]) => solidNav(!e.isIntersecting), { threshold: 0.05 });
    io.observe(document.querySelector('.hero'));
    return;
  }

  document.body.classList.add('js-anim');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Entrada ao carregar
  // (anima os elementos internos, para não disputar propriedades com o scroll)
  // O logo se monta: as duas cirandas giram até o lugar, o spiral se desenha
  // e as palavras encaixam com um zoom leve.
  const L = (n) => `#heroLogo .lgw--${n} img`;
  gsap.timeline({ delay: 0.2, defaults: { ease: 'power3.out' } })
    .from(L('laranja'), { scale: 0.55, rotate: -50, opacity: 0, duration: 1.2 }, 0)
    .from(L('roxa'), { scale: 0.6, rotate: 35, opacity: 0, duration: 1.2 }, 0.08)
    .fromTo(L('spiral'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power2.inOut' }, 0.55)
    .from(L('ciranda'), { scale: 1.35, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' }, 0.5)
    .from(L('parao'), { scale: 0.7, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.65)
    .from(L('amanha'), { scale: 1.3, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' }, 0.78)
    .from('.hero__hint > *', { opacity: 0, y: 10, duration: 0.8 }, 1.1);

  // Linha do tempo presa ao scroll
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=230%',
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // A roda gira conforme o scroll: o tempo do vídeo acompanha o progresso da timeline
  const video = document.getElementById('heroVideo');
  const playhead = { t: 0 };
  let pending = false;
  const seek = () => {
    pending = false;
    if (video.readyState >= 1 && video.duration) {
      const t = Math.min(playhead.t, 0.999) * (video.duration - 0.05);
      if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
    }
  };
  tl.fromTo(playhead, { t: 0 }, {
    t: 1, duration: 1,
    onUpdate: () => { if (!pending) { pending = true; requestAnimationFrame(seek); } },
  }, 0);
  video.addEventListener('loadedmetadata', seek);

  // Carrega o vídeo inteiro na memória (5 MB): o avanço por scroll fica fluido
  // e funciona mesmo em servidores que não entregam o arquivo em partes.
  const src = video.querySelector('source').src;
  fetch(src)
    .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
    .then((blob) => {
      video.src = URL.createObjectURL(blob);
      video.load();
    })
    .catch(() => { /* fica com o carregamento normal */ });

  // Ponto de destino do logo: o logo pequeno do menu
  // Calculado pela posição sem transformações (offset), não pela posição na tela
  const toNav = () => {
    const w = logo.offsetWidth, h = logo.offsetHeight;
    const b = navBrand.getBoundingClientRect();
    return {
      x: (b.left + b.width / 2) - (logo.offsetLeft + w / 2),
      y: (b.top + b.height / 2) - (logo.offsetTop + h / 2),
      s: b.width / w,
    };
  };

  // Todas as etapas usam fromTo: o ponto de partida fica fixo mesmo quando o
  // layout é recalculado com a página rolada (redimensionar, girar o celular).
  tl.fromTo('.hero__hint', { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0)
    // a câmera entra na roda: crianças vêm para a frente mais rápido que o parque
    .fromTo('.layer--video', { scale: 1 }, { scale: 1.2, duration: 1 }, 0)
    // o logo sobe e encaixa no menu
    .fromTo(logo, { x: 0, y: 0, scale: 1, rotate: 0 }, {
      x: () => toNav().x, y: () => toNav().y, scale: () => toNav().s,
      rotate: 0, ease: 'power2.inOut', duration: 0.38,
    }, 0.02)
    // ...e enquanto viaja, as cirandas dão uma volta inteira em sentidos opostos,
    // no mesmo ritmo da viagem: aceleram juntas e freiam juntas, chegando
    // exatamente na posição do logo do menu (sem tranco na troca)
    .fromTo('.lgw--laranja', { rotate: 0 }, { rotate: 360, ease: 'power2.inOut', duration: 0.38 }, 0.02)
    .fromTo('.lgw--roxa', { rotate: 0 }, { rotate: -360, ease: 'power2.inOut', duration: 0.38 }, 0.02)
    .fromTo('.lgw--spiral', { rotate: 0, scale: 1 }, { rotate: -6, scale: 1.06, duration: 0.19, yoyo: true, repeat: 1 }, 0)
    .fromTo('.lgw--ciranda', { scale: 1 }, { scale: 1.07, duration: 0.19, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
    .fromTo('.lgw--parao', { scale: 1 }, { scale: 0.93, duration: 0.19, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.02)
    .fromTo('.lgw--amanha', { scale: 1 }, { scale: 1.08, duration: 0.19, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.04)
    .fromTo(navBrand, { opacity: 0 }, { opacity: 1, duration: 0.02 }, 0.4)
    .fromTo(logo, { opacity: 1 }, { opacity: 0, duration: 0.02 }, 0.41)
    // escurece para o texto entrar
    .fromTo('.hero__shade', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.3)
    .fromTo('.hero__eyebrow', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.48)
    .fromTo('.hero__title .line > span', { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, stagger: 0.1, duration: 0.2, ease: 'power3.out' }, 0.5)
    .fromTo('.hero__lead', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.12 }, 0.74)
    .fromTo('.hero__ctas', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.12 }, 0.82)
    .to({}, { duration: 0.1 }); // respiro antes de soltar

  // Menu fica sólido um pouco antes de os textos da hero surgirem
  // (o primeiro, "Associação Ciranda…", entra em 0.48 da linha do tempo)
  const heroST = tl.scrollTrigger;
  const NAV_SOLIDO = 0.42;
  ScrollTrigger.create({
    start: () => heroST.start + (heroST.end - heroST.start) * (NAV_SOLIDO / tl.duration()),
    end: 'max',
    onEnter: () => solidNav(true),
    onLeaveBack: () => solidNav(false),
  });

  // Revelação suave do título da seção seguinte
  gsap.from('.realidade__copy > *, .realidade .foto', {
    y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.realidade', start: 'top 70%' },
  });
  gsap.to('.blob--verde', {
    rotate: 25, yPercent: -20,
    scrollTrigger: { trigger: '.realidade', start: 'top bottom', end: 'bottom top', scrub: true },
  });


  // Fotos das seções: um leve movimento da imagem dentro da moldura enquanto rola
  gsap.utils.toArray('.foto img').filter((img) => !img.closest('.acao')).forEach((img) => {
    gsap.fromTo(img, { yPercent: -4 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Quem somos: o texto entra, o ano sobe e os cartões chegam em sequência
  gsap.from('.quem__intro > *', {
    y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.quem', start: 'top 70%' },
  });
  gsap.from('.quem__ano > *', {
    yPercent: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: '.quem__ano', start: 'top 80%' },
  });
  gsap.from('.quem__card', {
    y: 60, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.quem__cards', start: 'top 85%' },
  });
  gsap.from('.quem__blob', {
    scale: 0, rotate: -90, stagger: 0.15, duration: 0.9, delay: 0.25, ease: 'back.out(1.8)',
    scrollTrigger: { trigger: '.quem__cards', start: 'top 85%' },
  });

  // Como atuamos: a linha da trilha enche com o scroll e acende cada passo
  const atuamos = document.querySelector('.atuamos');
  if (atuamos) {
    atuamos.classList.add('is-anim');
    gsap.from('.atuamos__head > *', {
      y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.atuamos', start: 'top 70%' },
    });
    const passos = gsap.utils.toArray('.trilha__passo');
    const fill = document.querySelector('.trilha__fill');
    ScrollTrigger.create({
      trigger: '.trilha', start: 'top 65%', end: 'bottom 55%', scrub: 0.8,
      animation: gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none' }),
      onUpdate: (st) => passos.forEach((p, i) => p.classList.toggle('on', st.progress >= i / (passos.length - 1) - 0.02)),
    });
    gsap.from('.atuamos__media', {
      y: 60, opacity: 0, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.atuamos__grid', start: 'top 75%' },
    });
    gsap.from('.pilar', {
      y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.pilares', start: 'top 85%' },
    });
    gsap.from('.pilar__icon', {
      scale: 0, rotate: -90, stagger: 0.12, duration: 0.9, delay: 0.25, ease: 'back.out(1.8)',
      scrollTrigger: { trigger: '.pilares', start: 'top 85%' },
    });
  }

  // Presença: a seção fica presa e a galeria anda para o lado com o scroll (livre, sem encaixe)
  const presenca = document.querySelector('.presenca');
  if (presenca) {
    presenca.classList.add('is-anim');
    const trilho = presenca.querySelector('.presenca__trilho');
    // mede pela largura da própria seção: dentro de um iframe ou com a barra do celular
    // mudando, a largura da janela pode não bater com a da página
    const distancia = () => {
      const ultimo = trilho.lastElementChild;
      const fim = ultimo.offsetLeft + ultimo.offsetWidth + parseFloat(getComputedStyle(trilho).paddingRight || 0);
      return Math.max(0, fim - presenca.clientWidth);
    };
    const tlP = gsap.timeline();
    tlP.to(trilho, { x: () => -distancia(), ease: 'none' }, 0)
       .fromTo('.presenca__fill', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
    ScrollTrigger.create({
      animation: tlP,
      trigger: presenca, pin: '.presenca__pin', start: 'top top',
      end: () => `+=${distancia()}`,
      scrub: 1, invalidateOnRefresh: true,
    });
    // recalcula se a largura da seção mudar depois de carregar (fontes, iframe, girar o celular)
    let larguraP = presenca.clientWidth, tRefresh;
    new ResizeObserver(() => {
      if (presenca.clientWidth === larguraP) return;
      larguraP = presenca.clientWidth;
      clearTimeout(tRefresh); tRefresh = setTimeout(() => ScrollTrigger.refresh(), 200);
    }).observe(presenca);
    window.addEventListener('load', () => ScrollTrigger.refresh());
    gsap.from('.presenca__intro > *', {
      y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: presenca, start: 'top 70%' },
    });
  }

  // Impacto: os números contam do zero até o valor quando entram na tela
  if (document.querySelector('.impacto')) {
    gsap.from('.impacto .eyebrow, .impacto__title', {
      y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.impacto', start: 'top 70%' },
    });
    gsap.from('.impacto__item', {
      y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.impacto__grid', start: 'top 80%' },
    });
    document.querySelectorAll('[data-contar]').forEach((el, i) => {
      ScrollTrigger.create({
        trigger: '.impacto__grid', start: 'top 80%', once: true,
        onEnter: () => {
          // lê o valor na hora (a planilha já pode ter atualizado o número)
          const final = Number(el.textContent.replace(/\D/g, '')) || 0;
          const obj = { v: 0 };
          gsap.to(obj, {
            v: final, duration: 1.8, delay: 0.15 + i * 0.1, ease: 'power2.out',
            onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('pt-BR'); },
          });
        },
      });
    });
  }

  // Vozes: prévia muda ao passar o mouse; clique abre o depoimento completo com som
  const vozes = document.querySelector('.vozes');
  if (vozes) {
    gsap.from('.vozes__head > *', {
      y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: vozes, start: 'top 70%' },
    });
    gsap.from('.voz', {
      y: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.vozes__lista', start: 'top 85%' },
    });
  }

  // Como ajudar: título e abas entram ao chegar
  if (document.querySelector('.ajudar')) {
    gsap.from('.ajudar .eyebrow, .ajudar__title, .abas', {
      y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.ajudar', start: 'top 70%' },
    });
  }

  // Transparência: texto e documentos entram ao chegar
  if (document.querySelector('.transp')) {
    gsap.from('.transp__copy > *', {
      y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.transp', start: 'top 70%' },
    });
    gsap.from('.docs__item', {
      y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.docs', start: 'top 80%' },
    });
  }

  // Contato: texto, canais e formulário entram ao chegar
  if (document.querySelector('.contato')) {
    gsap.from('.contato__copy > *, .canais li', {
      y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.contato', start: 'top 70%' },
    });
    gsap.from('.contato__form', {
      y: 50, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.contato', start: 'top 60%' },
    });
  }

  // Como ajudar: "Sua doação vira..." — a seção fica presa e as palavras trocam
  // acompanhando o scroll normal da página (sem encaixe). Entre uma troca e outra há
  // uma pausa, para a frase ficar parada e legível enquanto a pessoa rola.
  const vira = document.querySelector('.vira');
  if (vira) {
    vira.classList.add('is-anim');
    const items = gsap.utils.toArray('.vira__item');
    const dots = gsap.utils.toArray('.vira__dots i');
    const last = items.length - 1;
    // tudo fica visível o tempo todo: quem esconde a palavra é a "janela" da linha
    items.forEach((item, i) => {
      if (i === 0) return;
      gsap.set(item.querySelector('.vira__word'), { yPercent: 110 });
      gsap.set(item.querySelector('.vira__fact'), { autoAlpha: 0, y: 10 });
    });
    gsap.set('.vira__ctas', { autoAlpha: 0, y: 20 });

    const PAUSA = 1;      // trecho de scroll com a frase parada
    const TROCA = 1;      // trecho de scroll da troca
    const marcos = [0];   // onde cada passo fica completo (para os tracinhos)
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' } });
    tl.to({}, { duration: PAUSA * 0.5 }); // a primeira frase fica um pouco parada antes de trocar
    items.forEach((item, i) => {
      if (i === 0) return;
      const prev = items[i - 1];
      tl.to(prev.querySelector('.vira__word'), { yPercent: -110, duration: TROCA })
        .to(prev.querySelector('.vira__fact'), { autoAlpha: 0, y: -10, duration: TROCA * 0.5 }, '<')
        .to(item.querySelector('.vira__word'), { yPercent: 0, duration: TROCA }, '<0.15')
        .to(item.querySelector('.vira__fact'), { autoAlpha: 1, y: 0, duration: TROCA * 0.6 }, '<0.4');
      if (i === last) tl.to('.vira__ctas', { autoAlpha: 1, y: 0, duration: TROCA * 0.6 }, '<0.2');
      marcos.push(tl.duration() - TROCA * 0.5);
      tl.to({}, { duration: i === last ? PAUSA * 0.5 : PAUSA });
    });

    ScrollTrigger.create({
      animation: tl,
      trigger: vira, pin: '.vira__pin', start: 'top top',
      end: () => `+=${window.innerHeight * 0.75 * last}`,
      scrub: 1.2, // a animação "persegue" o scroll com atraso suave, sem trancos
    });
    // os tracinhos seguem a animação (não o scroll), para acender junto com a palavra
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      let n = 0;
      marcos.forEach((m, k) => { if (t >= m) n = k; });
      dots.forEach((d, k) => d.classList.toggle('on', k <= n));
    });

    // blobs: só um leve movimento contínuo, acompanhando o scroll
    gsap.to('.vira__blob--laranja', { rotate: 40, xPercent: -14, ease: 'none', scrollTrigger: { trigger: vira, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.vira__blob--verde', { rotate: -30, yPercent: 25, ease: 'none', scrollTrigger: { trigger: vira, start: 'top bottom', end: 'bottom top', scrub: true } });
  }




  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
