import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // Safari's bars growing/shrinking shouldn't re-measure the story

// always start the story from the top (a refresh mid-story would land inside a pinned scene)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
document.documentElement.classList.add('locked'); // no scrolling behind the loading screen
window.scrollTo(0, 0);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// smooth scrolling (skipped for reduced motion)
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// cast
const groomY = $('#groomY'), brideY = $('#brideY');       // younger: Pune, Hyderabad
const groom = $('#groom'), bride = $('#bride');           // grown-up: Tampa onward
const friends = $('#friends');
const eating = $('#eating');
// vehicles
const bus = $('#bus'), car = $('#car');
const busBody = bus.querySelector('.body'), carBody = car.querySelector('.body');
const busWheels = bus.querySelectorAll('.wheel img'), carWheels = car.querySelectorAll('.wheel img');
const planeA = $('#planeA'), planeB = $('#planeB'), planeC1 = $('#planeC1'), planeC2 = $('#planeC2');
// scenery
const roadSvg = $('#road');
const bgPune = $('#bgPune'), bgAtl = $('#bgAtl'), mandapam = $('#bgMandapam');
const sceneHyd = $('#sceneHyd'), sceneSplit = $('#sceneSplit'), sceneTampa = $('#sceneTampa');
const washSunset = $('#washSunset'), washDay = $('#washDay');
// text and meter
const caps = $$('.cap');
const cue = $('#cue');
const dotHim = $('#dotHim'), dotHer = $('#dotHer'), mHeart = $('#mHeart');
const mls = $$('.ml');
const bigHeart = $('#bigHeart'), polaroid = $('#polaroid');
const petals = $$('.petal');

// sizes: everyone is placed relative to the centre using the person height H
const H = () => groom.offsetHeight || window.innerHeight * 0.4;
const W = () => window.innerWidth;
const off = (k) => () => Math.max(-0.43 * W(), Math.min(0.43 * W(), k * H()));
const vw = (n) => () => (W() * n) / 100;
const vh = (n) => () => (window.innerHeight * n) / 100;

const allActors = [groomY, brideY, groom, bride, friends, eating, sceneHyd, sceneSplit, sceneTampa];
// The story is built only once every picture is ready and the page is at the top,
// so every starting position is recorded from the true opening state (never mid-story).
function buildStory() {
  gsap.set(allActors, { xPercent: -50 });
  gsap.set([groom, bride, eating, bgAtl, roadSvg, sceneHyd, sceneSplit, sceneTampa], { autoAlpha: 0 });
  gsap.set(polaroid, { xPercent: -50, yPercent: -50, rotation: -3, y: 40 });
  gsap.set(caps.slice(1), { autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#journey',
      start: 'top top',
      end: () => '+=' + window.innerHeight * 22.75,
      pin: '#stage',
      scrub: reduce ? true : 0.9,
      invalidateOnRefresh: false,
    },
  });

  // starting positions live in the timeline so they recalculate on resize
  tl.set(friends, { x: 0, scale: 1 }, 0)
    .set(groomY, { x: off(-0.86) }, 0)
    .set(brideY, { x: off(0.84) }, 0);

  // helpers -------------------------------------------------------
  const capIn = (i, at) => tl.fromTo(caps[i], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, at);
  const capOut = (i, at) => tl.to(caps[i], { autoAlpha: 0, y: -14, duration: 0.35, ease: 'power1.in' }, at);
  const out = (els, at, d = 0.35) => tl.to(els, { autoAlpha: 0, y: 12, duration: d }, at);
  const enter = (el, x, at, extra = {}) =>
    tl.set(el, { x, y: 14, ...extra }, at - 0.01).to(el, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, at);
  const meter = (gap, step, at) => {
    tl.to(dotHim, { left: 50 - gap / 2 + '%', duration: 0.8, ease: 'power2.inOut' }, at)
      .to(dotHer, { left: 50 + gap / 2 + '%', duration: 0.8, ease: 'power2.inOut' }, at)
      .to(mls, { autoAlpha: 0, duration: 0.2 }, at)
      .to(mls[step - 1], { autoAlpha: 1, duration: 0.3 }, at + 0.2);
  };
  const drive = (veh, body, wheels, at, mid, exit) => {
    tl.set(veh, { autoAlpha: 1, x: vw(-95) }, at)
      .to(veh, { x: 0, duration: mid, ease: 'power2.out' }, at)
      .to(wheels, { rotation: '+=900', duration: mid, ease: 'power2.out' }, at)
      .to(body, { y: -3, duration: 0.08, repeat: Math.round((mid + exit) / 0.08) - 1, yoyo: true }, at)
      .to(veh, { x: vw(100), duration: exit, ease: 'power2.in' }, at + mid + 0.2)
      .to(wheels, { rotation: '+=900', duration: exit, ease: 'power2.in' }, at + mid + 0.2)
      .set(veh, { autoAlpha: 0 }, at + mid + 0.2 + exit);
  };
  const roadIn = (at) => tl.fromTo(roadSvg, { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, immediateRender: false }, at);
  const roadOut = (at) => tl.to(roadSvg, { autoAlpha: 0, duration: 0.3 }, at);
  const fly = (plane, at, dur, from, to, rot = -8) => {
    tl.set(plane, { autoAlpha: 1, x: from.x, y: from.y, rotation: rot, scale: from.s ?? 1 }, at)
      .to(plane, { x: to.x, duration: dur, ease: 'none' }, at)
      .to(plane, { y: to.y, duration: dur, ease: 'power1.in' }, at)
      .to(plane, { scale: to.s ?? 1, duration: dur }, at)
      .set(plane, { autoAlpha: 0 }, at + dur);
  };

  // 0 · title → Pune ---------------------------------------------
  tl.to(cue, { autoAlpha: 0, duration: 0.3 }, 0.05);
  capOut(0, 0.3);
  capIn(1, 0.65);

  // 1 · Pune → Hyderabad by bus (everyone rides) ------------------
  capOut(1, 1.7);
  out([groomY, brideY], 1.7);
  out(friends, 1.8, 0.5);
  roadIn(1.9);
  drive(bus, busBody, busWheels, 2.1, 1.0, 1.0);
  tl.to(bgPune, { x: vw(-30), autoAlpha: 0, duration: 1.2 }, 2.4);
  tl.fromTo(sceneHyd, { x: vw(35), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.1, ease: 'power2.out' }, 3.1);
  roadOut(4.1);
  meter(60, 2, 4.0);
  capIn(2, 4.3);

  // 2 · Hyderabad → US: his flight to Tampa first, then hers to Dallas
  capOut(2, 5.4);
  fly(planeA, 5.6, 1.3, { x: vw(-62), y: vh(10), s: 0.75 }, { x: vw(62), y: vh(-46), s: 1 }, -10);
  fly(planeB, 6.8, 1.3, { x: vw(-62), y: vh(10), s: 0.75 }, { x: vw(62), y: vh(-46), s: 1 }, -10);
  tl.to(sceneHyd, { autoAlpha: 0.35, duration: 0.6 }, 5.6);
  tl.to(sceneHyd, { autoAlpha: 0, y: -24, duration: 0.6 }, 7.3);
  tl.fromTo(sceneSplit, { autoAlpha: 0, scale: 0.96, transformOrigin: '50% 100%' }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'power2.out' }, 8.0);
  meter(92, 3, 8.0);
  capIn(3, 8.6);

  // 3 · Dallas → Tampa: we met, and the world got its colour back --
  capOut(3, 9.9);
  fly(planeC1, 10.0, 1.3, { x: vw(28), y: vh(-4), s: 0.7 }, { x: vw(-36), y: vh(-30), s: 0.9 }, 8);
  tl.to(sceneSplit, { autoAlpha: 0.3, duration: 0.5 }, 10.0);
  tl.to(sceneSplit, { autoAlpha: 0, duration: 0.5 }, 10.9);
  tl.fromTo(sceneTampa, { autoAlpha: 0, scale: 1.04, transformOrigin: '50% 100%' }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 11.1);
  tl.to(washSunset, { autoAlpha: 0.55, duration: 0.9 }, 11.1);
  meter(30, 4, 11.2);
  capIn(4, 11.7);

  // 4 · Tampa → Atlanta by car ------------------------------------
  capOut(4, 12.9);
  tl.to(sceneTampa, { autoAlpha: 0.35, duration: 0.4 }, 12.9);
  roadIn(13.0);
  drive(car, carBody, carWheels, 13.2, 1.0, 1.0);
  tl.to(sceneTampa, { x: vw(-30), autoAlpha: 0, duration: 1.0 }, 13.5);
  tl.fromTo(bgAtl, { x: vw(35), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.1, ease: 'power2.out' }, 14.1);
  tl.to(washSunset, { autoAlpha: 0, duration: 0.8 }, 13.9).to(washDay, { autoAlpha: 1, duration: 0.8 }, 14.1);
  roadOut(15.2);
  meter(10, 5, 15.1);
  enter(eating, 0, 15.3);
  capIn(5, 15.5);

  // 5 · Atlanta → Hyderabad, home for the wedding -----------------
  capOut(5, 16.6);
  out(eating, 16.6);
  fly(planeC2, 16.7, 1.5, { x: vw(-66), y: vh(8), s: 0.75 }, { x: vw(66), y: vh(-50), s: 1.05 }, -9);
  tl.to(bgAtl, { autoAlpha: 0, y: -20, duration: 0.6 }, 17.1);
  tl.to(washDay, { autoAlpha: 0, duration: 0.6 }, 17.3);
  tl.fromTo(mandapam, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, 17.7);
  enter(groom, off(-0.62), 18.5);
  enter(bride, off(0.6), 18.5);
  tl.to(groom, { x: off(-0.12), duration: 0.9, ease: 'power2.inOut' }, 19.0);
  tl.to(bride, { x: off(0.1), duration: 0.9, ease: 'power2.inOut' }, 19.0);
  meter(0, 6, 19.0);
  tl.to([dotHim, dotHer], { autoAlpha: 0, duration: 0.2 }, 19.8)
    .fromTo(mHeart, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, 19.85);
  tl.fromTo(bigHeart, { autoAlpha: 0, scale: 0.3, y: 10 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(3)' }, 19.9);
  capIn(6, 20.0);
  petals.forEach((p, i) => {
    const at = 19.9 + (i % 6) * 0.12;
    tl.fromTo(p, { autoAlpha: 0, y: 0, rotation: 0 }, { autoAlpha: 0.9, duration: 0.1 }, at)
      .to(p, { y: vh(105 - (i % 4) * 6), x: (i % 2 ? 1 : -1) * (12 + (i % 5) * 8), rotation: 220 + i * 25, duration: 1.6 }, at);
  });
  tl.to([groom, bride, bigHeart], { autoAlpha: 0, duration: 0.4 }, 20.8);
  tl.to(polaroid, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 20.9);
  tl.to({}, { duration: 0.8 }, 21.5); // hold the last frame before the page moves on

  // memory polaroids: arrive, stick on the scene (a little scrapbook pile), leave when the page moves on
  // (on narrow screens they land in the middle, then shrink and pin to a top corner)
  {
    const m = (id) => $('#' + id);
    const narrow = () => window.innerWidth < 900;
    const PIN = 0.5;
    // o: { inset: px pulled toward centre (desktop), dy: fraction of viewport height (desktop), pdy: px down (phone) }
    const side = (card, dir, o) => () => {
      if (narrow()) return 0;
      return dir * (window.innerWidth / 2 - card.offsetWidth / 2 - Math.max(20, window.innerWidth * 0.025) - (o.inset || 0) * window.innerWidth);
    };
    const deskY = (o) => () => (narrow() ? 0 : (o.dy || 0) * window.innerHeight);
    const pinX = (card, dir, o) => () => narrow() ? dir * (window.innerWidth / 2 - card.offsetWidth * PIN / 2 - 10 - (o.pinset || 0)) : side(card, dir, o)();
    const pinY = (card, o) => () => narrow() ? -window.innerHeight * 0.52 + 215 + card.offsetHeight * PIN / 2 + (o.pdy || 0) : deskY(o)();
    const pinS = () => (narrow() ? PIN : 1);
    const GH = 2.2, GT = 1.3, GA = 1.8; // extra scroll time after Hyderabad, Tampa, Atlanta
    tl.shiftChildren(GA, false, 16.55);
    tl.shiftChildren(GT, false, 12.85);
    tl.shiftChildren(GH, false, 5.35);
    const memory = (card, scene, dir, at, leaveAt, o = {}) => {
      const rot = o.rot ?? dir * 3;
      tl.fromTo(card,
          { autoAlpha: 0, x: () => dir * window.innerWidth * 0.7, yPercent: -50, y: -40, rotation: dir * 14, scale: 0.7 },
          { autoAlpha: 1, x: side(card, dir, o), y: deskY(o), rotation: rot, scale: 1, duration: 0.6, ease: 'power2.out' }, at)
        .to(scene, { autoAlpha: () => (narrow() ? 0.2 : 1), duration: 0.4 }, at)
        .to(card, { x: pinX(card, dir, o), y: pinY(card, o), scale: pinS, rotation: rot + dir * 2, duration: 0.5, ease: 'power2.inOut' }, at + 0.8)
        .to(scene, { autoAlpha: 1, duration: 0.4 }, at + 0.85)
        .to(card, { autoAlpha: 0, x: () => dir * window.innerWidth * 0.8, y: '-=40', rotation: dir * 14, duration: 0.5, ease: 'power2.in' }, leaveAt);
    };
    // Hyderabad: Golconda on the right, two food nights piled on the left
    const hydOut = 5.6 + GH;
    memory(m('memHyd'), sceneHyd, 1, 4.9, hydOut, { dy: -0.04 });
    memory(m('memStreet'), sceneHyd, -1, 5.55, hydOut, { dy: -0.07, rot: -5 });
    memory(m('memResto'), sceneHyd, -1, 6.2, hydOut, { dy: 0.13, inset: 0.07, rot: 4, pdy: 70, pinset: 40 });
    // Tampa: Universal left, springs right
    const tampaOut = 12.9 + GH + GT;
    memory(m('memTampa'), sceneTampa, -1, 11.9 + GH, tampaOut);
    memory(m('memSprings'), sceneTampa, 1, 12.35 + GH, tampaOut);
    // Atlanta: Smokies right, Catan left
    const atlOut = 16.55 + GH + GT + GA - 0.05;
    memory(m('memSmokies'), eating, 1, 15.6 + GH + GT, atlOut);
    memory(m('memCatan'), eating, -1, 16.2 + GH + GT, atlOut);
  }

  // ================================================================
  // Celebrations: one garden world, each event flies in and out
  // ================================================================
  {
    const cHills = $('#cHills'), cGarden = $('#cGarden'), cGarland = $('#cGarland');
    const cHead = $('#cHead'), cEnd = $('#cEnd'), cFinal = $('#cFinal');
    const evs = $$('.c-ev');

    gsap.set([cHills, cGarden, cHead], { xPercent: -50 });

    const ct = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#celebrate',
        start: 'top top',
        end: () => '+=' + window.innerHeight * 10 * ((2.0 + evs.length * 2.5 + 2.1) / 11.6),
        pin: '#cstage',
        scrub: reduce ? true : 0.9,
        invalidateOnRefresh: false,
      },
    });

    // the garden world rises in while the stage arrives
    ct.fromTo(cHills, { y: () => window.innerHeight * 0.25 }, { y: 0, duration: 1.2, ease: 'power2.out' }, 0)
      .fromTo(cGarden, { y: () => window.innerHeight * 0.55 }, { y: 0, duration: 1.3, ease: 'power2.out' }, 0)
      .fromTo(cGarland, { yPercent: -100 }, { yPercent: 0, duration: 0.9, ease: 'back.out(1.4)' }, 0.25)
      .fromTo(cHead, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.6)
      .to(cHead, { autoAlpha: 0, y: -16, duration: 0.4 }, 1.7);

    // each event: picture glides in on an arc like the planes, details follow, then both float away
    evs.forEach((ev, i) => {
      const card = ev.querySelector('.c-card'), info = ev.querySelector('.c-info');
      const s = 2.0 + i * 2.5;
      const dir = i % 2 ? -1 : 1; // alternate the side it comes from
      ct.fromTo(card,
          { autoAlpha: 0, x: () => dir * window.innerWidth * 0.7, y: () => -window.innerHeight * 0.32, rotation: dir * 14, scale: 0.6 },
          { autoAlpha: 1, x: 0, y: 0, rotation: dir * -2, scale: 1, duration: 1.0, ease: 'power2.out' }, s)
        .fromTo(info, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, s + 0.6)
        .to(info, { autoAlpha: 0, y: -18, duration: 0.4 }, s + 1.75)
        .to(card,
          { autoAlpha: 0, x: () => -dir * window.innerWidth * 0.75, y: () => -window.innerHeight * 0.4, rotation: dir * -16, scale: 0.65, duration: 0.8, ease: 'power2.in' }, s + 1.8);
    });

    // ending: the two of you under the banyan tree
    const e = 2.0 + evs.length * 2.5;
    ct.fromTo(cEnd, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, e)
      .to(cGarland, { yPercent: -100, duration: 0.6 }, e)
      .fromTo(cFinal, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, e + 0.8)
      .to({}, { duration: 0.8 }, e + 1.3);
  }
  // play everything once forwards and back so each step records its start in order
  ScrollTrigger.getAll().forEach((st) => st.animation && st.animation.progress(1, true).progress(0, true));
}

// background music: tries to start on its own; browsers usually block sound until the guest taps,
// so the "Tap to open our story" button on the loading screen starts it. The corner button pauses/plays.
let startMusic = () => {};
{
  const audio = $('#bgm'), btn = $('#musicBtn');
  let wanted = true, hasSong = false;
  const show = (on) => {
    btn.classList.toggle('playing', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  };
  const play = () => {
    if (!hasSong) return;
    audio.volume = 0.7;
    const p = audio.play();
    if (p) p.then(() => show(true)).catch(() => show(false));
  };
  startMusic = () => { if (wanted) play(); };
  const first = (e) => {
    if (e.target.closest && e.target.closest('#musicBtn')) return;
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach((t) => window.removeEventListener(t, first, true));
    if (wanted && audio.paused) play();
  };
  fetch(audio.src, { method: 'HEAD' }).then((r) => {
    if (!r.ok) return;
    hasSong = true;
    btn.hidden = false;
    audio.preload = 'auto';
    play(); // works where the browser allows autoplay
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach((t) => window.addEventListener(t, first, true));
    btn.addEventListener('click', () => {
      if (audio.paused) { wanted = true; play(); } else { wanted = false; audio.pause(); show(false); }
    });
  }).catch(() => {});
}

// loading screen: wait for the pictures (or 15 s at most), then measure everything once more
{
  const loader = document.getElementById('loader');
  const him = document.getElementById('lHim'), her = document.getElementById('lHer'), msg = document.getElementById('lMsg');
  const imgs = [...document.images];
  const total = imgs.length;
  let done = 0, finished = false;
  const step = () => {
    const f = Math.min(1, done / total);
    him.style.left = f * 50 + '%';
    her.style.left = 100 - f * 50 + '%';
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    him.style.left = her.style.left = '50%';
    window.scrollTo(0, 0);
    buildStory();
    ScrollTrigger.refresh();
    msg.textContent = 'Our story is ready.';
    const open = document.getElementById('lOpen');
    open.hidden = false;
    open.addEventListener('click', () => {
      startMusic();
      document.documentElement.classList.remove('locked');
      window.scrollTo(0, 0);
      if (lenis) lenis.scrollTo(0, { immediate: true });
      ScrollTrigger.refresh();
      loader.classList.add('done');
    }, { once: true });
  };
  imgs.forEach((img) => {
    img.loading = 'eager';
    // count a picture once it has loaded AND been fully decoded, so Safari never shows it half-drawn
    const ok = () => { done++; step(); if (done >= total) finish(); };
    const ready = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(ok);
    if (img.complete) ready(); else { img.addEventListener('load', ready, { once: true }); img.addEventListener('error', ok, { once: true }); }
  });
  setTimeout(() => { if (!finished) msg.textContent = 'Almost there…'; }, 6000);
  setTimeout(finish, 15000);
}
