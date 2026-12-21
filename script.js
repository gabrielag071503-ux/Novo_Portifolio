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

const revealTargets = document.querySelectorAll('.about-grid, .stack, .project-card, .contact h2, .socials');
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
const whatsappNumber = '5571993815504';
const contactForm = document.querySelector('#contact-form');
const formNote = document.querySelector('#form-note');
const whatsappLink = document.querySelector('.whatsapp-link');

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
});

whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Olá! Gostaria de entrar em contato.')}`;
whatsappLink.target = '_blank';
whatsappLink.rel = 'noreferrer';

const hero = document.querySelector('.hero');
const about = document.querySelector('#sobre');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('a[href="#inicio"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
});

if (hero && !reduceMotion) {
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scroll = 0;
  let targetScroll = Math.min(window.scrollY, hero.offsetHeight);
  let visible = true;
  let frame = 0;

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  const syncHeroVisibility = () => {
    const isNowVisible = about
      ? about.getBoundingClientRect().top > 0
      : hero.getBoundingClientRect().bottom > 0;
    if (isNowVisible !== visible) {
      visible = isNowVisible;
      hero.classList.toggle('is-idle', !visible);
      if (visible) schedule();
    }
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
    syncHeroVisibility();
    if (visible) schedule();
  }, { passive: true });

  window.addEventListener('resize', syncHeroVisibility, { passive: true });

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

  syncHeroVisibility();
  schedule();
}

const parallaxShapes = document.querySelectorAll('.visual-shape');
const stackCards = [...document.querySelectorAll('.project-card')];

if ((parallaxShapes.length || stackCards.length) && !reduceMotion) {
  let scrollFrame = 0;
  const updateProjects = () => {
    scrollFrame = 0;
    const vh = window.innerHeight;

    parallaxShapes.forEach(shape => {
      const rect = shape.parentElement.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / vh));
      shape.style.setProperty('--py', (progress * -24).toFixed(1));
    });

    const activeStack = vh >= 660;
    stackCards.forEach((card, i) => {
      if (!activeStack) {
        card.style.setProperty('--stack-scale', '1');
        card.style.setProperty('--stack-dim', '1');
        return;
      }
      let depth = 0;
      for (let j = i + 1; j < stackCards.length; j++) {
        const dist = stackCards[j].getBoundingClientRect().top - card.getBoundingClientRect().top;
        depth += Math.max(0, Math.min(1, 1 - (dist - 24) / Math.max(card.offsetHeight, 1)));
      }
      card.style.setProperty('--stack-scale', (1 - depth * 0.045).toFixed(3));
      card.style.setProperty('--stack-dim', (1 - depth * 0.25).toFixed(3));
    });
  };

  const scheduleProjects = () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateProjects);
  };

  window.addEventListener('scroll', scheduleProjects, { passive: true });
  window.addEventListener('resize', scheduleProjects, { passive: true });
  updateProjects();
}