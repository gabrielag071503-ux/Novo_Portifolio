const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const setVars = (el, vars) => { for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v); };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Menu mobile e retorno ao topo
const menuButton = $('.menu-toggle'), menu = $('.nav-links');
const setMenu = open => {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  $('span', menuButton).textContent = open ? '×' : '☰';
};
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
$$('a[href="#inicio"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}));

// Reveal on scroll + brilho do cursor
const revealTargets = $$('.about-grid, .player-card, .player-panel, .project-card, .contact h2, .contact-intro, .socials, .phone-wrap');
const revealObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
}), { threshold: 0.14 });
revealTargets.forEach(el => { el.classList.add('reveal'); revealObs.observe(el); });

const glow = $('.cursor-glow');
if (glow && finePointer) {
  window.addEventListener('pointermove', e => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }, { passive: true });
}

// Ano e formulário WhatsApp
$('#year').textContent = new Date().getFullYear();
const whatsappNumber = '5571993815504';
const contactForm = $('#contact-form'), formNote = $('#form-note'), whatsappLink = $('.whatsapp-link');
const sentGroup = $('#sent-group'), sentText = $('#sent-text'), chatBody = $('.chat-body');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!/^\d{10,15}$/.test(whatsappNumber)) {
    formNote.textContent = 'Configure o número do WhatsApp em script.js para ativar o envio.';
    formNote.classList.add('form-error');
    return;
  }
  const fd = new FormData(contactForm);
  const msg = `Olá! Meu nome é ${fd.get('name')}. Meu e-mail é ${fd.get('email')}.\n\n${fd.get('message')}`;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  formNote.textContent = 'WhatsApp aberto com sua mensagem. Revise e envie por lá.';
  formNote.classList.remove('form-error');
  sentText.textContent = fd.get('message');
  sentGroup.hidden = false;
  contactForm.reset();
  chatBody.scrollIntoView({ block: 'nearest', behavior: 'auto' });
});
Object.assign(whatsappLink, { href: `https://wa.me/${whatsappNumber}`, target: '_blank', rel: 'noreferrer' });

// Efeito 1: Cortina + parallax do Hero
const hero = $('.hero'), aboutSection = $('.about');
if (hero && !reduceMotion) {
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0, targetScroll = Math.min(window.scrollY, hero.offsetHeight);
  let heroActive = window.scrollY < hero.offsetHeight + 40, frame = 0;

  const schedule = () => { if (!frame) frame = requestAnimationFrame(updateHero); };
  const syncVisibility = () => {
    const heroH = Math.max(hero.offsetHeight, 1);
    targetScroll = clamp(window.scrollY, 0, heroH);
    heroActive = window.scrollY < heroH + 40;
    hero.classList.toggle('is-idle', !heroActive);
  };
  const updateHero = () => {
    frame = 0;
    const heroH = Math.max(hero.offsetHeight, 1);
    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;
    scroll += (targetScroll - scroll) * 0.2;
    if (Math.abs(targetScroll - scroll) < 0.2) scroll = targetScroll;
    const cp = clamp(scroll / heroH, 0, 1).toFixed(4);
    setVars(hero, { '--mx': ptr.x.toFixed(4), '--my': ptr.y.toFixed(4), '--sy': scroll.toFixed(1), '--cp': cp });
    if (aboutSection) aboutSection.style.setProperty('--cp', cp);
    const settled = Math.abs(ptr.tx - ptr.x) < 0.001 && Math.abs(ptr.ty - ptr.y) < 0.001 && Math.abs(targetScroll - scroll) < 0.2;
    if (!settled && (heroActive || targetScroll !== scroll)) schedule();
  };

  window.addEventListener('scroll', () => { syncVisibility(); schedule(); }, { passive: true });
  window.addEventListener('resize', () => { syncVisibility(); schedule(); });
  if (finePointer) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ptr.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (heroActive) schedule();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; schedule(); });
  }
  syncVisibility();
  schedule();
}

// Efeitos 2 e 3: Baralho 3D + parallax nas formas e seções
const projectList = $('.project-list');
const projectCards = projectList ? $$('.project-card', projectList) : [];
const bgParallaxSections = [['.about', '--p-about'], ['.player', '--p-player'], ['.contact', '--p-contact']]
  .map(([sel, prop]) => ({ el: $(sel), prop })).filter(x => x.el);

if (!reduceMotion && (projectCards.length || bgParallaxSections.length)) {
  const shapeSpecs = [
    { y: -76, x: 28, r: 0, s: 0.15, wordY: 22 },
    { y: 86, x: -32, r: 0, s: -0.12, wordY: -24 },
    { y: 80, x: 22, r: 62, s: 0.14, wordY: -22 }
  ];
  const cardStates = projectCards.map((card, i) => ({
    card, visual: $('.project-visual', card), shape: $('.visual-shape', card), word: $('.visual-word', card),
    spec: shapeSpecs[i % shapeSpecs.length], height: 430, px: 0, py: 0, tpx: 0, tpy: 0
  }));
  let stackTop = 96, stackStep = 22, listGap = 96, fxFrame = 0;

  const measureDeck = () => {
    if (!projectList) return;
    const st = getComputedStyle(projectList);
    stackTop = parseFloat(st.getPropertyValue('--stack-top')) || 96;
    stackStep = parseFloat(st.getPropertyValue('--stack-step')) || 22;
    listGap = parseFloat(st.rowGap || st.gap) || 96;
    cardStates.forEach(s => { s.height = s.card.offsetHeight || 430; });
  };
  const queueFx = () => { if (!fxFrame) fxFrame = requestAnimationFrame(updateScrollFx); };

  const updateScrollFx = () => {
    fxFrame = 0;
    const vh = window.innerHeight, scrollY = window.scrollY;
    const isNarrow = window.innerWidth <= 800, rotMult = isNarrow ? 0.56 : 1;
    let pointerMoving = false;

    bgParallaxSections.forEach(({ el, prop }) => {
      const r = el.getBoundingClientRect();
      const progress = clamp((vh * 0.5 - (r.top + r.height * 0.5)) / Math.max(vh + r.height * 0.6, 1), -1, 1);
      el.style.setProperty(prop, progress.toFixed(4));
    });

    if (projectList && cardStates.length) {
      let cursor = projectList.getBoundingClientRect().top + scrollY;
      const stickYs = [], curTops = [];
      cardStates.forEach((s, i) => {
        const stickY = stackTop + i * stackStep;
        stickYs.push(stickY);
        curTops.push(Math.max(stickY, cursor - scrollY));
        cursor += s.height + listGap;
      });

      cardStates.forEach((s, i) => {
        let depth = 0;
        for (let j = i + 1; j < cardStates.length; j++) {
          const start = stickYs[i] + s.height;
          depth += Math.pow(clamp((start - curTops[j]) / Math.max(start - stickYs[j], 1), 0, 1), 0.78);
        }
        const enter = i === 0 ? 0 : Math.pow(clamp((curTops[i] - stickYs[i]) / Math.max(vh * 0.62, 260), 0, 1), 1.35);
        const dir = i % 2 === 0 ? -1 : 1;
        const rotZ = (dir * (Math.min(depth, 1) * 5.2 + Math.max(depth - 1, 0) * 3.6) - dir * 4.8 * enter) * rotMult;
        setVars(s.card, {
          '--dx': `${(-dir * 22 * enter * rotMult).toFixed(1)}px`,
          '--dy': `${(-depth * (isNarrow ? 13 : 18)).toFixed(1)}px`,
          '--drx': `${Math.min(depth * 11, 24).toFixed(2)}deg`,
          '--drz': `${rotZ.toFixed(2)}deg`,
          '--ds': clamp(1 - depth * 0.09 - enter * 0.045, 0.76, 1).toFixed(4),
          '--d-bright': clamp(1 - depth * 0.29, 0.38, 1).toFixed(3),
          '--d-sat': clamp(1 - depth * 0.23, 0.48, 1).toFixed(3),
          '--d-blur': `${Math.min(depth * (isNarrow ? 1.0 : 1.3), 2.8).toFixed(2)}px`
        });

        s.px += (s.tpx - s.px) * 0.1;
        s.py += (s.tpy - s.py) * 0.1;
        if (Math.abs(s.tpx - s.px) > 0.002 || Math.abs(s.tpy - s.py) > 0.002) pointerMoving = true;

        const vp = clamp((vh * 0.5 - (curTops[i] + s.height * 0.5)) / Math.max(vh * 0.72, 320), -1.2, 1.2) + depth * 0.38;
        const sp = s.spec;
        if (s.shape) setVars(s.shape, {
          '--shape-x': `${(sp.x * vp + s.px * 22).toFixed(1)}px`,
          '--shape-y': `${(sp.y * vp + s.py * 18).toFixed(1)}px`,
          '--shape-r': `${(sp.r * vp + s.px * (i === 2 ? 12 : 0)).toFixed(2)}deg`,
          '--shape-s': clamp(1 + sp.s * vp, 0.82, 1.24).toFixed(4)
        });
        if (s.word) setVars(s.word, {
          '--word-x': `${(s.px * -10).toFixed(1)}px`,
          '--word-y': `${(sp.wordY * vp + s.py * -8).toFixed(1)}px`
        });
      });
    }
    if (pointerMoving) queueFx();
  };

  if (finePointer) {
    cardStates.forEach(s => {
      if (!s.visual) return;
      s.card.addEventListener('pointermove', e => {
        const r = s.visual.getBoundingClientRect();
        s.tpx = clamp((e.clientX - (r.left + r.width * 0.5)) / Math.max(r.width * 0.5, 1), -1.2, 1.2);
        s.tpy = clamp((e.clientY - (r.top + r.height * 0.5)) / Math.max(r.height * 0.5, 1), -1.2, 1.2);
        queueFx();
      }, { passive: true });
      s.card.addEventListener('pointerleave', () => { s.tpx = 0; s.tpy = 0; queueFx(); });
    });
  }
  window.addEventListener('scroll', queueFx, { passive: true });
  window.addEventListener('resize', () => { measureDeck(); queueFx(); });
  if ('ResizeObserver' in window && projectList) {
    const ro = new ResizeObserver(() => { measureDeck(); queueFx(); });
    cardStates.forEach(s => ro.observe(s.card));
  }
  measureDeck();
  queueFx();
}

// Tela de carregamento (Loader)
const root = document.documentElement, loader = $('#loader'), hud = $('.hud');
let hudLive = !(loader && root.classList.contains('has-loader'));
const showHud = () => { if (hud) hud.classList.add('is-on'); };

if (loader && root.classList.contains('has-loader')) {
  root.setAttribute('data-loader', 'ready');
  const tips = [
    'Um commit por feature salva vidas.',
    'Se funcionou de primeira, desconfie.',
    'O console.log é o melhor amigo do dev. E o pior vício.',
    'Todo layout quebra no celular. Testa antes de comemorar.',
    'Ctrl+Z não resolve a vida, mas resolve quase tudo no código.',
    'Antes de culpar o navegador, revise o seu CSS.',
    'Café não é opcional. Dark mode também não.'
  ];
  const skipBtn = $('.loader-skip', loader), statusEl = $('.loader-status', loader), pctEl = $('.loader-pct', loader);
  const tipLine = $('.loader-tip', loader), tipText = $('.loader-tip-text', loader);
  const lockedAreas = $$('header, main, footer'), startedAt = performance.now();
  let pageReady = document.readyState === 'complete', progress = 0, finished = false, closing = 0;
  let tipIndex = Math.floor(Math.random() * tips.length);

  tipText.textContent = tips[tipIndex];
  lockedAreas.forEach(el => el.setAttribute('inert', ''));
  skipBtn.focus({ preventScroll: true });
  window.addEventListener('load', () => { pageReady = true; }, { once: true });

  const tipTimer = setInterval(() => {
    tipLine.classList.add('is-swapping');
    setTimeout(() => {
      tipIndex = (tipIndex + 1) % tips.length;
      tipText.textContent = tips[tipIndex];
      tipLine.classList.remove('is-swapping');
    }, 350);
  }, 2000);

  const onKey = e => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish(); } };
  const finish = () => {
    if (finished) return;
    finished = true;
    clearInterval(tipTimer);
    clearTimeout(closing);
    window.removeEventListener('keydown', onKey);
    try { localStorage.setItem('gb-visited', '1'); } catch (err) {}
    root.classList.remove('loader-hold');
    loader.classList.add('is-done');
    lockedAreas.forEach(el => el.removeAttribute('inert'));
    hudLive = true;
    showHud();
    setTimeout(() => root.classList.remove('has-loader'), 800);
  };
  window.addEventListener('keydown', onKey);
  skipBtn.addEventListener('click', finish);

  const tick = now => {
    if (finished) return;
    const eased = 1 - Math.pow(1 - Math.min((now - startedAt) / 3600, 1), 2.2);
    const target = Math.min(eased * 100, pageReady ? 100 : 92);
    progress = Math.min(target, progress + Math.max((target - progress) * 0.14, 0.35));
    loader.style.setProperty('--p', progress.toFixed(1));
    pctEl.textContent = `${Math.floor(progress)}%`;
    if (progress >= 99.9) {
      pctEl.textContent = '100%';
      statusEl.textContent = 'PRONTO';
      closing = setTimeout(finish, 500);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
} else {
  showHud();
}

// HUD (minimapa, relógio e toast de áreas)
if (hud) {
  const areas = $$('[data-area]'), mapNumber = $('.mm-num', hud), toast = $('.hud-toast', hud), toastName = $('.toast-name', hud);
  const clockH = $('.clock-h', hud), clockM = $('.clock-m', hud), phoneTime = $('.phone-time'), footer = $('footer');
  const visited = new Set(), pad = v => String(v).padStart(2, '0');
  let toastTimer = 0, hudFrame = 0;

  const updateClock = () => {
    const now = new Date(), h = pad(now.getHours()), m = pad(now.getMinutes());
    clockH.textContent = h;
    clockM.textContent = m;
    if (phoneTime) phoneTime.textContent = `${h}:${m}`;
  };
  updateClock();
  setInterval(updateClock, 1000);

  const updateHud = () => {
    hudFrame = 0;
    const range = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const overlap = footer ? window.innerHeight - footer.getBoundingClientRect().top : 0;
    setVars(hud, { '--p': (clamp(window.scrollY / range, 0, 1) * 100).toFixed(1), '--lift': Math.max(overlap, 0).toFixed(0) });
    if (hero && window.scrollY < hero.offsetHeight * 0.55) mapNumber.textContent = '01';
  };
  const queueHud = () => { if (!hudFrame) hudFrame = requestAnimationFrame(updateHud); };
  window.addEventListener('scroll', queueHud, { passive: true });
  window.addEventListener('resize', queueHud);
  updateHud();

  const areaObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const i = areas.indexOf(e.target), name = e.target.dataset.area;
    if (i === 0 || (hero && window.scrollY < hero.offsetHeight * 0.55)) return;
    mapNumber.textContent = pad(i + 1);
    if (visited.has(name) || !hudLive) return;
    visited.add(name);
    toastName.textContent = name;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3600);
  }), { rootMargin: '-45% 0px -50% 0px' });
  areas.slice(1).forEach(el => areaObs.observe(el));
}

// Inclinação 3D do celular
const phoneWrap = $('.phone-wrap'), phoneStage = $('.phone-stage');
if (phoneWrap && phoneStage && finePointer) {
  phoneWrap.addEventListener('pointermove', e => {
    if (reduceMotion) return;
    const b = phoneWrap.getBoundingClientRect();
    setVars(phoneStage, {
      '--ry': `${(((e.clientX - b.left) / b.width - 0.5) * 9).toFixed(2)}deg`,
      '--rx': `${(((e.clientY - b.top) / b.height - 0.5) * -7).toFixed(2)}deg`
    });
  });
  phoneWrap.addEventListener('pointerleave', () => setVars(phoneStage, { '--rx': '0deg', '--ry': '0deg' }));
}
