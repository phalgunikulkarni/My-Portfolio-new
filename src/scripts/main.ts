import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll(sel)) as T[];

/* ---------------- Intro: one slash splits the night ---------------- */

function runIntro(done: () => void) {
  const intro = $('.intro');
  if (!intro || reduced || !document.documentElement.classList.contains('play-intro')) {
    intro?.remove();
    done();
    return;
  }
  try {
    sessionStorage.setItem('intro-seen', '1');
  } catch {}
  document.body.classList.add('intro-active');

  const finish = () => {
    intro.remove();
    document.body.classList.remove('intro-active');
    done();
  };
  // safety net: never trap a visitor behind the intro
  const failSafe = window.setTimeout(finish, 4000);

  const tl = gsap.timeline({
    onComplete: () => {
      window.clearTimeout(failSafe);
      finish();
    },
  });
  tl.to('.intro-line-glow', { strokeDashoffset: 0, duration: 0.4, ease: 'power3.in' }, 0.3)
    .to('.intro-line', { strokeDashoffset: 0, duration: 0.32, ease: 'power3.in' }, 0.34)
    .to('.intro-flash', { opacity: 0.85, duration: 0.07 }, 0.68)
    .to('.intro-flash', { opacity: 0, duration: 0.35 }, 0.75)
    .to('.cut-a', { yPercent: -106, rotate: -1.5, duration: 0.95, ease: 'power3.inOut' }, 0.8)
    .to('.cut-b', { yPercent: 106, rotate: 1.5, duration: 0.95, ease: 'power3.inOut' }, 0.8)
    .to('.intro-line, .intro-line-glow', { opacity: 0, duration: 0.3 }, 0.85);
}

/* ---------------- Hero entrance ---------------- */

function heroIn() {
  if (reduced) {
    gsap.set('#cut-line i', { scaleX: 1, opacity: 0.5 });
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('#n1', { yPercent: 110, duration: 0.9 }, 0)
    .from('#n2', { yPercent: 110, duration: 0.9 }, 0.12)
    .fromTo('#cut-line i', { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 0.55, ease: 'power4.in' }, 0.6)
    .to('#cut-line i', { opacity: 0.5, duration: 0.8 }, 1.35)
    .from(['#hero-role', '#hero-learning', '#hero-pitch'], { opacity: 0, y: 18, duration: 0.7, stagger: 0.12 }, 0.7)
    .from('#hero-actions', { opacity: 0, y: 18, duration: 0.7 }, 1.1)
    .from('#hero-figure', { opacity: 0, x: 40, duration: 1.2 }, 0.3)
    .from('#moon', { opacity: 0, scale: 0.92, duration: 1.6 }, 0);
}

/* ---------------- Embers and wisteria petals ---------------- */

function startFx() {
  const canvas = $<HTMLCanvasElement>('#fx');
  const hero = $('.hero');
  if (!canvas || !hero || reduced) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  type P = { x: number; y: number; r: number; vx: number; vy: number; ph: number; petal: boolean; rot: number };
  const count = w < 700 ? 34 : 70;
  const make = (initial: boolean): P => {
    const petal = Math.random() < 0.38;
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : petal ? -10 : h + 10,
      r: petal ? 3 + Math.random() * 3 : 1 + Math.random() * 2,
      vx: petal ? 0.25 + Math.random() * 0.5 : (Math.random() - 0.5) * 0.3,
      vy: petal ? 0.25 + Math.random() * 0.55 : -(0.25 + Math.random() * 0.7),
      ph: Math.random() * Math.PI * 2,
      petal,
      rot: Math.random() * Math.PI,
    };
  };
  const ps: P[] = Array.from({ length: count }, () => make(true));

  let running = true;
  let raf = 0;
  const frame = (t: number) => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.x += p.vx + Math.sin(t / 1400 + p.ph) * 0.25;
      p.y += p.vy;
      p.rot += 0.01;
      if (p.y < -20 || p.y > h + 20 || p.x > w + 20 || p.x < -20) ps[i] = make(false);
      if (p.petal) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = 'rgba(155,130,224,0.75)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const a = 0.45 + 0.45 * Math.sin(t / 260 + p.ph);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(255,214,150,${a})`);
        g.addColorStop(0.4, `rgba(226,70,60,${a * 0.6})`);
        g.addColorStop(1, 'rgba(192,21,47,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  // pause when the hero is off screen or the tab is hidden
  const toggle = (on: boolean) => {
    if (on && !running) {
      running = true;
      raf = requestAnimationFrame(frame);
    } else if (!on) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
  new IntersectionObserver(([e]) => toggle(e.isIntersecting && !document.hidden)).observe(hero);
  document.addEventListener('visibilitychange', () => toggle(!document.hidden));
}

/* ---------------- Mouse parallax in the hero ---------------- */

function parallax() {
  const hero = $('.hero');
  if (!hero || reduced || window.matchMedia('(pointer: coarse)').matches) return;
  const moonX = gsap.quickTo('#moon', 'x', { duration: 1.2, ease: 'power3' });
  const moonY = gsap.quickTo('#moon', 'y', { duration: 1.2, ease: 'power3' });
  const figX = gsap.quickTo('#hero-figure', 'x', { duration: 1.4, ease: 'power3' });
  const figY = gsap.quickTo('#hero-figure', 'y', { duration: 1.4, ease: 'power3' });
  hero.addEventListener('pointermove', (e) => {
    const ev = e as PointerEvent;
    const nx = ev.clientX / window.innerWidth - 0.5;
    const ny = ev.clientY / window.innerHeight - 0.5;
    moonX(nx * -26);
    moonY(ny * -18);
    figX(nx * 16);
    figY(ny * 10);
  });
}

/* ---------------- Nav, progress bar, scroll spy ---------------- */

function nav() {
  const bar = $('#nav');
  const progress = $('#progress');
  const btn = $('#menu-btn');
  const links = $('#nav-links');

  const onScroll = () => {
    bar?.classList.toggle('scrolled', window.scrollY > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn?.addEventListener('click', () => {
    const open = links?.classList.toggle('open') ?? false;
    btn.setAttribute('aria-expanded', String(open));
  });
  links?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) {
      links.classList.remove('open');
      btn?.setAttribute('aria-expanded', 'false');
    }
  });

  const anchors = $$<HTMLAnchorElement>('.nav-links a');
  const map = new Map(anchors.map((a) => [a.getAttribute('href')!.slice(1), a]));
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          anchors.forEach((a) => a.removeAttribute('aria-current'));
          map.get(en.target.id)?.setAttribute('aria-current', 'true');
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  map.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
}

/* ---------------- Section titles: a blade wipes each one in ---------------- */

function titles() {
  $$('.title-wrap').forEach((wrap) => {
    const blade = $('.blade', wrap);
    if (reduced) {
      wrap.classList.add('shown');
      return;
    }
    ScrollTrigger.create({
      trigger: wrap,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const h2 = $('h2', wrap);
        gsap
          .timeline()
          .fromTo(h2, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.85, ease: 'power3.inOut' }, 0)
          .fromTo(blade, { left: '0%', opacity: 1 }, { left: '100%', duration: 0.85, ease: 'power3.inOut' }, 0)
          .to(blade, { opacity: 0, duration: 0.2 }, 0.8)
          .add(() => wrap.classList.add('shown'));
      },
    });
  });
  // safety net: if scripts stall, show every title
  window.setTimeout(() => $$('.title-wrap').forEach((w) => w.classList.add('shown')), 6000);
}

/* ---------------- Counters in About ---------------- */

function counters() {
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    if (reduced) return;
    const state = { v: 0 };
    el.textContent = (0).toFixed(decimals) + suffix;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () =>
        gsap.to(state, {
          v: target,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => (el.textContent = state.v.toFixed(decimals) + suffix),
          onComplete: () => (el.textContent = target.toFixed(decimals) + suffix),
        }),
    });
  });
}

/* ---------------- Project filters ---------------- */

function filters() {
  const buttons = $$<HTMLButtonElement>('.filter');
  const items = $$<HTMLDetailsElement>('.scroll');
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const f = b.dataset.filter!;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      items.forEach((it) => {
        const show = f === 'all' || (it.dataset.groups || '').split(' ').includes(f);
        it.hidden = !show;
      });
      ScrollTrigger.refresh();
    }),
  );
  // layout changes when a project opens or closes
  items.forEach((it) => it.addEventListener('toggle', () => ScrollTrigger.refresh()));
}

/* ---------------- Copy email ---------------- */

function copyEmail() {
  const btn = $<HTMLButtonElement>('#copy-mail');
  const status = $('#copy-status');
  btn?.addEventListener('click', async () => {
    const email = btn.dataset.email || '';
    try {
      await navigator.clipboard.writeText(email);
      if (status) status.textContent = 'Email address copied.';
    } catch {
      if (status) status.textContent = `Copy failed. My email is ${email}.`;
    }
    window.setTimeout(() => status && (status.textContent = ''), 3500);
  });
}

/* ---------------- Click slash ---------------- */

function clickSlash() {
  if (reduced) return;
  document.addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, select')) return;
    const s = document.createElement('div');
    s.className = 'click-slash';
    s.style.left = `${e.clientX}px`;
    s.style.top = `${e.clientY}px`;
    document.body.appendChild(s);
    gsap.fromTo(s, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.14, ease: 'power3.out' });
    gsap.to(s, { opacity: 0, duration: 0.35, delay: 0.12, onComplete: () => s.remove() });
  });
}

/* ---------------- Start ---------------- */

nav();
titles();
counters();
filters();
copyEmail();
clickSlash();
startFx();
parallax();
runIntro(heroIn);
