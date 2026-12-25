const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-links');

menuButton.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.querySelector('span').textContent = isOpen ? '×' : '☰';
});

menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.querySelector('span').textContent = '☰';
}));

const revealTargets = document.querySelectorAll('.about-grid, .player-card, .player-panel, .project-card, .contact h2, .contact-intro, .socials, .phone-wrap');
revealTargets.forEach(item => item.classList.add('reveal'));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
revealTargets.forEach(item => observer.observe(item));

const glow = document.querySelector('.cursor-glow');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (glow && finePointer) {
  window.addEventListener('pointermove', event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

document.querySelector('#year').textContent = new Date().getFullYear();
const whatsappNumber = '55DDDNUMERO';
const contactForm = document.querySelector('#contact-form');
const formNote = document.querySelector('#form-note');
const whatsappLink = document.querySelector('.whatsapp-link');
const sentGroup = document.querySelector('#sent-group');
const sentText = document.querySelector('#sent-text');
const chatBody = document.querySelector('.chat-body');

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!/^\d{10,15}$/.test(whatsappNumber)) {
    formNote.textContent = 'Configure o número do WhatsApp em script.js para ativar o envio.';
    formNote.classList.add('form-error');
    return;
  }
  const formData = new FormData(contactForm);
  const message = `Olá! Meu nome é ${formData.get('name')}. Meu e-mail é ${formData.get('email')}.\n\n${formData.get('message')}`;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  formNote.textContent = 'WhatsApp aberto com sua mensagem. Revise e envie por lá.';
  formNote.classList.remove('form-error');
  sentText.textContent = formData.get('message');
  sentGroup.hidden = false;
  contactForm.reset();
  chatBody.scrollIntoView({ block: 'nearest', behavior: 'auto' });
});

whatsappLink.href = `https://wa.me/${whatsappNumber}`;
whatsappLink.target = '_blank';
whatsappLink.rel = 'noreferrer';

const hero = document.querySelector('.hero');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (hero && !reduceMotion) {
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scroll = 0;
  let targetScroll = Math.min(window.scrollY, hero.offsetHeight);
  let visible = true;
  let frame = 0;

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  const update = () => {
    frame = 0;
    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;
    scroll += (targetScroll - scroll) * 0.18;
    hero.style.setProperty('--mx', pointer.x.toFixed(4));
    hero.style.setProperty('--my', pointer.y.toFixed(4));
    hero.style.setProperty('--sy', scroll.toFixed(1));
    const settled =
      Math.abs(pointer.targetX - pointer.x) < 0.001 &&
      Math.abs(pointer.targetY - pointer.y) < 0.001 &&
      Math.abs(targetScroll - scroll) < 0.1;
    if (!settled && visible) schedule();
  };

  window.addEventListener('scroll', () => {
    targetScroll = Math.min(window.scrollY, hero.offsetHeight);
    if (visible) schedule();
  }, { passive: true });

  if (finePointer) {
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      pointer.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      schedule();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      schedule();
    });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    hero.classList.toggle('is-idle', !visible);
    if (visible) schedule();
  }).observe(hero);

  schedule();
}

const root = document.documentElement;
const loader = document.querySelector('#loader');
const hud = document.querySelector('.hud');
let hudLive = !(loader && root.classList.contains('has-loader'));

const showHud = () => {
  if (hud) hud.classList.add('is-on');
};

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
  const skipButton = loader.querySelector('.loader-skip');
  const statusText = loader.querySelector('.loader-status');
  const percentText = loader.querySelector('.loader-pct');
  const tipLine = loader.querySelector('.loader-tip');
  const tipText = loader.querySelector('.loader-tip-text');
  const lockedAreas = document.querySelectorAll('header, main, footer');
  const minDuration = 3600;
  const startedAt = performance.now();
  let pageReady = document.readyState === 'complete';
  let progress = 0;
  let tipIndex = Math.floor(Math.random() * tips.length);
  let finished = false;
  let closing = 0;

  tipText.textContent = tips[tipIndex];
  lockedAreas.forEach(area => area.setAttribute('inert', ''));
  skipButton.focus({ preventScroll: true });
  window.addEventListener('load', () => { pageReady = true; }, { once: true });

  const rotateTip = () => {
    tipLine.classList.add('is-swapping');
    window.setTimeout(() => {
      tipIndex = (tipIndex + 1) % tips.length;
      tipText.textContent = tips[tipIndex];
      tipLine.classList.remove('is-swapping');
    }, 350);
  };
  const tipTimer = window.setInterval(rotateTip, 2000);

  const onKey = event => {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      finish();
    }
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearInterval(tipTimer);
    window.clearTimeout(closing);
    window.removeEventListener('keydown', onKey);
    try {
      window.localStorage.setItem('gb-visited', '1');
    } catch (error) {
      finished = true;
    }
    root.classList.remove('loader-hold');
    loader.classList.add('is-done');
    lockedAreas.forEach(area => area.removeAttribute('inert'));
    hudLive = true;
    showHud();
    window.setTimeout(() => root.classList.remove('has-loader'), 800);
  };

  window.addEventListener('keydown', onKey);
  skipButton.addEventListener('click', finish);

  const tick = now => {
    if (finished) return;
    const timed = Math.min((now - startedAt) / minDuration, 1);
    const eased = 1 - Math.pow(1 - timed, 2.2);
    const cap = pageReady ? 100 : 92;
    const target = Math.min(eased * 100, cap);
    progress = Math.min(target, progress + Math.max((target - progress) * 0.14, 0.35));
    loader.style.setProperty('--p', progress.toFixed(1));
    percentText.textContent = `${Math.floor(progress)}%`;
    if (progress >= 99.9) {
      percentText.textContent = '100%';
      statusText.textContent = 'PRONTO';
      closing = window.setTimeout(finish, 500);
      return;
    }
    window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
} else {
  showHud();
}

if (hud) {
  const areas = [...document.querySelectorAll('[data-area]')];
  const mapNumber = hud.querySelector('.mm-num');
  const toast = hud.querySelector('.hud-toast');
  const toastName = hud.querySelector('.toast-name');
  const clockHours = hud.querySelector('.clock-h');
  const clockMinutes = hud.querySelector('.clock-m');
  const phoneTime = document.querySelector('.phone-time');
  const footer = document.querySelector('footer');
  const visitedAreas = new Set();
  let toastTimer = 0;
  let hudFrame = 0;

  const pad = value => String(value).padStart(2, '0');

  const updateClock = () => {
    const now = new Date();
    clockHours.textContent = pad(now.getHours());
    clockMinutes.textContent = pad(now.getMinutes());
    if (phoneTime) phoneTime.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  const updateHud = () => {
    hudFrame = 0;
    const range = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(window.scrollY / range, 0), 1);
    const overlap = footer ? window.innerHeight - footer.getBoundingClientRect().top : 0;
    hud.style.setProperty('--p', (ratio * 100).toFixed(1));
    hud.style.setProperty('--lift', Math.max(overlap, 0).toFixed(0));
  };

  const queueHud = () => {
    if (!hudFrame) hudFrame = window.requestAnimationFrame(updateHud);
  };

  window.addEventListener('scroll', queueHud, { passive: true });
  window.addEventListener('resize', queueHud);
  updateHud();

  const areaObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const index = areas.indexOf(entry.target);
      const name = entry.target.dataset.area;
      mapNumber.textContent = pad(index + 1);
      if (index === 0 || visitedAreas.has(name) || !hudLive) return;
      visitedAreas.add(name);
      toastName.textContent = name;
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  areas.forEach(area => areaObserver.observe(area));
}

const phoneWrap = document.querySelector('.phone-wrap');
const phoneStage = document.querySelector('.phone-stage');

if (phoneWrap && phoneStage && finePointer) {
  phoneWrap.addEventListener('pointermove', event => {
    if (reduceMotion) return;
    const box = phoneWrap.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    phoneStage.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
    phoneStage.style.setProperty('--rx', `${(y * -7).toFixed(2)}deg`);
  });
  phoneWrap.addEventListener('pointerleave', () => {
    phoneStage.style.setProperty('--rx', '0deg');
    phoneStage.style.setProperty('--ry', '0deg');
  });
}