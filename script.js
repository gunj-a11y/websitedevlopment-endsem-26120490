/* === motion-gate === */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && CSS.supports('animation-timeline: view()')) document.documentElement.setAttribute('data-8b-live', '');

/* === section-script:nav === */
(() => {
  const root = document.getElementById('nav');
  if (!root) return;
  const toggle = root.querySelector('.nav__toggle');
  const menu = root.querySelector('.nav__menu');
  const close = root.querySelector('.nav__close');
  let last = scrollY, turn = scrollY, dir = 0;
  const setState = state => {
    root.dataset.state = state;
    if (state !== 'hidden') root.dataset.form = state === 'top' ? 'full' : 'compact';
  };
  const update = () => {
    const y = scrollY;
    const d = y - last;
    if (d !== 0) {
      const nd = d > 0 ? 1 : -1;
      if (nd !== dir) { dir = nd; turn = last; }
    }
    last = y;
    if (y < 60) setState('top');
    else if (dir > 0 && y - turn > 40) setState('hidden');
    else if (dir < 0 && turn - y > 24) setState('shown');
  };
  addEventListener('scroll', update, { passive: true });
  setState(scrollY < 60 ? 'top' : 'shown');
  const setOpen = open => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) { window.motionKit?.wheel?.stop(); menu.querySelector('a')?.focus(); }
    else { window.motionKit?.wheel?.start(); toggle.focus(); }
  };
  toggle.addEventListener('click', () => setOpen(menu.hidden));
  close.addEventListener('click', () => setOpen(false));
  menu.addEventListener('click', event => { if (event.target.closest('a')) { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); window.motionKit?.wheel?.start(); } });
  addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) setOpen(false); });
})();

/* === section-script:opening === */
(() => {
  const root = document.getElementById('opening');
  if (!root) return;
  const hero = root.querySelector('.op__hero');
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => { root.dataset.loop = entry.isIntersecting ? 'on' : 'off'; }).observe(hero);
})();

/* === motion-kit === */
(() => {
const live = document.documentElement.hasAttribute('data-8b-live');
const measures = new Set();
let queued = false;
const run = fn => { try { fn(); } catch (error) { console.error('[motion-kit] measure failed', error); } };
const remeasure = () => {
if (queued) return;
queued = true;
requestAnimationFrame(() => { queued = false; measures.forEach(run); realign(); });
};
const realign = () => document.getAnimations().forEach(animation => {
if (animation.timeline && animation.timeline !== document.timeline && animation.playState === 'running') { animation.pause(); animation.play(); }
});
window.motionKit = {
live,
box(element) {
if (!(element instanceof HTMLElement)) { const r = element.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }
let x = 0, y = 0, node = element;
while (node) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
return { x, y, w: element.offsetWidth, h: element.offsetHeight };
},
set(element, vars) { for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, String(value)); },
measure(fn) { if (!live) return; measures.add(fn); run(fn); },
scene(id, fn) {
if (!live) return;
try { fn(); } catch (error) {
console.error(`[motion-kit] scene ${id} failed; its section stays static`, error);
document.querySelector(`style[data-8b-part="scene:${id}"]`)?.setAttribute('media', 'not all');
}
}
};
if (!live) { window.motionReady = Promise.resolve(); return; }
const number = () => document.querySelectorAll('[data-8b-items]').forEach(group => {
let items;
try { items = [...group.querySelectorAll(group.getAttribute('data-8b-items'))]; } catch { return; }
items.forEach((item, index) => { item.style.setProperty('--i', index); item.style.setProperty('--n', items.length); });
});
number();
measures.add(number);
requestAnimationFrame(realign);
new ResizeObserver(remeasure).observe(document.body);
document.fonts?.ready.then(remeasure);
addEventListener('load', remeasure);
window.motionReady = (document.fonts?.ready ?? Promise.resolve()).then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
})();
(() => {
const kit = window.motionKit;
if (!kit.live || !matchMedia('(pointer: fine)').matches) return;
let target = scrollY, current = scrollY, last = 0, running = false, paused = false;
const inner = (node, dy) => {
for (; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
if (!/(auto|scroll)/.test(getComputedStyle(node).overflowY) || node.scrollHeight <= node.clientHeight) continue;
if (dy > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 1 : node.scrollTop > 0) return true;
}
return false;
};
const step = now => {
current += (target - current) * (1 - Math.exp(-5.3 * Math.min(0.05, (now - last) / 1000)));
last = now;
if (Math.abs(target - current) < 0.5) current = target;
scrollTo({ top: current, behavior: 'instant' });
if (current !== target) requestAnimationFrame(step); else running = false;
};
addEventListener('wheel', event => {
if (paused || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || inner(event.target, event.deltaY)) return;
event.preventDefault();
if (!running) target = current = scrollY;
const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1;
target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + event.deltaY * unit * 0.95));
if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
}, { passive: false });
kit.wheel = { stop() { paused = true; }, start() { paused = false; } };
})();
(() => {
const kit = window.motionKit;
if (!kit.live) return;
const at = element => {
const own = /^(\d{1,3}(?:\.\d+)?)%$/.exec((element.getAttribute('data-8b-enter') || '').trim());
return own && +own[1] <= 100 ? own[1] / 100 : 0.88;
};
let pending = [...document.querySelectorAll('[data-8b-motion]')].map(element => ({ element, y: 0, at: at(element) }));
let queued = false;
const check = () => {
queued = false;
pending = pending.filter(item => {
if (item.y > scrollY + innerHeight * item.at) return true;
item.element.classList.add('is-in');
return false;
});
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
kit.measure(() => { pending.forEach(item => { item.y = kit.box(item.element).y; }); queue(); });
addEventListener('scroll', queue, { passive: true });
})();
(() => {
if (!window.motionKit.live) return;
const sheet = new CSSStyleSheet();
sheet.replaceSync('[data-8b-off],[data-8b-off]::before,[data-8b-off]::after{animation-play-state:paused!important}');
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
const watch = new IntersectionObserver(entries => entries.forEach(entry => entry.target.toggleAttribute('data-8b-off', !entry.isIntersecting)));
const watched = new WeakSet();
const scan = () => document.getAnimations().forEach(animation => {
const element = animation.effect?.target;
if (!element || watched.has(element) || animation.effect.getTiming().iterations !== Infinity || animation.timeline !== document.timeline) return;
watched.add(element);
watch.observe(element);
});
scan();
addEventListener('load', scan);
document.addEventListener('animationstart', scan, true);
})();

/* === scene-script:day === */
motionKit.scene("day", () => {
  const stage = document.querySelector("#day .dy__pin");
  if (!stage) return;
  const room = document.createElement('div'), space = document.createElement('div'); room.className = "dy-pin-room"; space.className = "dy-pin-room-space"; space.setAttribute('aria-hidden', 'true'); stage.before(room); room.append(stage, space);
  const section = document.getElementById('day'), track = stage.querySelector('.dy__track');
  const leg = (name, start, end, from, to, distance) => {
    const at = point => from + (to - from) * Math.min(1, Math.max(0, (point - start) / (end - start)));
    const a = Math.min(distance, Math.max(0, start)), b = Math.max(a + 1, Math.min(distance, Math.max(0, end)));
    return { [`--day-${name}-start`]: `${a}px`, [`--day-${name}-end`]: `${b}px`, [`--day-${name}-from`]: at(a), [`--day-${name}-to`]: at(b) };
  };
  motionKit.measure(() => {
    const distance = Math.max(0, track.scrollWidth - stage.clientWidth);
    motionKit.set(section, { '--day-distance': `${distance}px` });
    [...track.children].forEach(panel => {
      const img = panel.querySelector('img');
      if (!img) return;
      const { x, w } = motionKit.box(panel), start = x - innerWidth, length = w + innerWidth;
      motionKit.set(img, { ...leg('in', start, start + length * 0.4, -7, 0, distance), ...leg('out', start + length * 0.6, start + length, 0, 7, distance) });
    });
  });
});

/* === scene-script:market === */
motionKit.scene("market", () => {
  const spread = document.querySelector("#market .mk__spread");
  if (!spread) return;
  const prints = [...spread.querySelectorAll('.mk__print')];
  motionKit.measure(() => {
    const box = motionKit.box(spread);
    prints.forEach(print => {
      const own = motionKit.box(print);
      motionKit.set(print, { '--market-x': `${box.x + box.w / 2 - own.x - own.w / 2}px`, '--market-y': `${Math.min(box.h / 2, innerHeight * 0.3) - (own.y - box.y + own.h / 2)}px` });
    });
  });
});

/* === scene-script:footer === */
motionKit.scene("footer", () => {
  const mark = document.querySelector("#footer .ft__mark");
  if (!mark) return;
  const text = mark.textContent.trim(), letters = [...text];
  mark.setAttribute('aria-label', text);
  mark.replaceChildren(...letters.map((letter, index) => {
    const c = document.createElement('span');
    c.className = 'c';
    c.setAttribute('aria-hidden', 'true');
    c.textContent = letter;
    motionKit.set(c, { '--i': index });
    return c;
  }));
  motionKit.set(mark, { '--n': letters.length });
});
