// First-visit product tour. Self-contained: it only reads the page, so it never touches saved drawings.
(() => {
  const KEY = 'sketchpad:tour', $ = id => document.getElementById(id);
  const touch = () => matchMedia('(pointer: coarse)').matches;
  const STEPS = [
    { id: 'ink', t: 'Colors and pens', d: () => (touch() ? 'Tap' : 'Click') + ' the dot for the next color. Hold it for pens and size.' },
    { id: 'er', t: 'Eraser', d: () => 'Switch to the eraser here, or hold it to clear the page. Undo is at the top left.' },
    { id: 'sh', t: 'Text', d: () => 'Add typed text, with a choice of fonts.' },
    { id: 'shb', t: 'Shapes', d: () => 'Pick a shape, then drag on the page.' },
    { id: 'add', t: 'Photos and maps', d: () => 'Bring in a picture or a map and draw over it.' },
    { demo: 'stack', t: 'Browse your pages', d: () => (touch() ? 'Slide on the stack to flip through, then tap to open.' : 'Scroll on the stack to flip through, then click to open.') + ' Try it in the box.' },
    { id: 'save', t: 'Save your work', d: () => 'Download this page as an image or PDF, or back up every page.' },
    { demo: 'new', t: 'Start a new page', d: () => touch() ? 'Swipe with four fingers. Your page moves to the corner stack. Try it in the box. You can replay this tour from Help.' : 'Press N. Your page moves to the corner stack. Try it now. You can replay this tour from Help.' }
  ];
  const FONTS = ['BBH Bartle', 'Google Sans', 'Henny Penny', 'Inter', 'Montserrat', 'Oi', 'Playfair Display', 'Rouge Script', 'Silkscreen'];
  const chip = x => '<span>' + x + '</span>';
  const INSIDE = {                                          // what is inside each tool
    ink: () => [...document.querySelectorAll('#pal [data-k] i')].slice(0, 6).map(c => '<span class="dotc" style="background:' + getComputedStyle(c).backgroundColor + '"></span>').join('') +
      ['Ballpoint', 'Fineliner', 'Fountain pen', 'Brush pen', 'Calligraphy', 'Pencil', 'Marker', 'Highlighter', 'Neon', 'Dashed'].map(chip).join(''),
    er: () => ['Tap: erase items', 'Hold: erase all'].map(chip).join(''),
    sh: () => FONTS.map(f => '<span translate="no" style="font-family:\'' + f + '\'">' + f + '</span>').join(''),
    shb: () => [...document.querySelectorAll('#shp .o svg')].map(v => chip(v.outerHTML)).join(''),
    add: () => ['Bangladesh', 'World', 'Africa', 'Asia', 'Europe', 'Americas', 'Photo…'].map(chip).join(''),
    save: () => [...document.querySelectorAll('#fm button')].map(b => chip(b.textContent)).join('')
  };
  const ART = ['M20 60q30-50 60-10t70-20', 'M30 30h60v45H30zM110 70l25-45 25 45z', 'M95 25a28 28 0 1 0 1 0M70 90h60'];
  const sheet = (i, cls) => '<div class="' + cls + '"><svg viewBox="0 0 180 110"><path d="' + ART[i] + '"/></svg></div>';
  let root, card, i = 0, timer = 0, back = null;

  function demo(kind) {
    const s = card.querySelector('.tstage'); clearInterval(timer); s.hidden = !kind; if (!kind) return;
    if (kind === 'new') {
      s.innerHTML = '<div class="blank">New page</div>' + sheet(0, 'pg') + (touch() ? '<div class="fingers"><i></i><i></i><i></i><i></i></div>' : '<button class="kbd" aria-label="Show what pressing N does">N</button>');
      const play = () => { s.classList.remove('play'); void s.offsetWidth; s.classList.add('play'); };
      s.onpointerdown = e => { s.dataset.y = e.clientY; }; s.onpointerup = play; s.onclick = play; s.onwheel = null; s.play = play;
      timer = setInterval(play, 2800); setTimeout(play, 500);
    } else {
      let k = 0, y = 0;
      s.innerHTML = sheet(0, 'pg view') + '<div class="mini">' + [0, 1, 2].map(n => sheet(n, 'c')).join('') + '</div>' + (touch() ? '<div class="fingers one"><i></i></div>' : '');
      s.classList.remove('play');
      const show = n => { k = (n + 3) % 3; s.querySelectorAll('.c').forEach((c, j) => c.classList.toggle('cur', j === k)); s.querySelector('.view path').setAttribute('d', ART[k]); };
      const stop = () => { clearInterval(timer); s.classList.add('used'); };
      s.onclick = e => { const c = e.target.closest('.c'); if (c) { stop(); show([...c.parentNode.children].indexOf(c)); } };
      s.onwheel = e => { e.preventDefault(); stop(); show(k + Math.sign(e.deltaY)); };
      s.onpointerdown = e => { y = e.clientY; }; s.onpointerup = e => { if (Math.abs(e.clientY - y) > 18) { stop(); show(k + Math.sign(e.clientY - y)); } };
      show(0); timer = setInterval(() => show(k + 1), 1500);
    }
  }

  function place() {
    const step = STEPS[i], ring = root.querySelector('.tring');
    let el = step.id && $(step.id), tucked = !!el && !el.getClientRects().length;
    if (tucked) el = $('more');
    card.querySelector('.tmore').hidden = !tucked;
    const r = el && el.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    ring.style.cssText = r ? 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px' : 'left:50%;top:50%;width:0;height:0;border:0';
    card.style.left = Math.max(12, Math.min(r ? r.left + r.width / 2 - w / 2 : (innerWidth - w) / 2, innerWidth - w - 12)) + 'px';
    card.style.top = Math.max(12, r ? Math.min(r.bottom + 12, innerHeight - h - 12) : (innerHeight - h) / 2) + 'px';
  }

  function show(n) {
    i = n; const step = STEPS[i], last = i === STEPS.length - 1;
    card.querySelector('h2').textContent = step.t; card.querySelector('.tdesc').textContent = step.d();
    card.querySelector('.tcount').textContent = (i + 1) + ' of ' + STEPS.length;
    card.querySelector('[data-a=back]').hidden = !i;
    card.querySelector('[data-a=next]').textContent = last ? 'Done' : 'Next';
    const tin = card.querySelector('.tin'); tin.innerHTML = INSIDE[step.id] ? INSIDE[step.id]() : ''; tin.hidden = !tin.innerHTML;
    demo(step.demo); place(); card.querySelector('[data-a=next]').focus();
  }

  function end() {
    clearInterval(timer); root.remove(); root = null;
    removeEventListener('keydown', keys, true); removeEventListener('resize', place);
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    if (back) back.focus();
  }

  function keys(e) {                                        // the tour owns the keyboard, so app shortcuts can't change the page underneath
    e.stopImmediatePropagation();
    const k = e.key, btns = [...card.querySelectorAll('button')].filter(b => b.getClientRects().length);
    if (k === 'Escape') end();
    else if (k === 'ArrowRight') { if (i < STEPS.length - 1) show(i + 1); }
    else if (k === 'ArrowLeft') { if (i) show(i - 1); }
    else if (k.toLowerCase() === 'n' && STEPS[i].demo === 'new') card.querySelector('.tstage').play();
    else if (k === 'Tab') { e.preventDefault(); btns[(btns.indexOf(document.activeElement) + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus(); }
  }

  function start() {
    if (root) return;
    back = document.activeElement;
    root = document.createElement('div'); root.id = 'tour';
    root.innerHTML = '<div class="tring"></div><div class="tcard" role="dialog" aria-modal="true" aria-labelledby="tourT"><div class="tstage"></div><h2 id="tourT"></h2><p class="tdesc" aria-live="polite"></p><div class="tin"></div><p class="tmore">You’ll find it under More.</p>' +
      '<div class="tnav"><button data-a="skip">Skip tour</button><span class="tcount"></span><button data-a="back">Back</button><button data-a="next"></button></div></div>';
    document.body.append(root); card = root.querySelector('.tcard');
    card.addEventListener('click', e => {
      const a = e.target.dataset.a;
      if (a === 'skip') end(); else if (a === 'back') show(i - 1); else if (a === 'next') i === STEPS.length - 1 ? end() : show(i + 1);
    });
    addEventListener('keydown', keys, true); addEventListener('resize', place);
    show(0);
  }

  window.startTour = start;                                // welcome.js offers it to new visitors
  addEventListener('load', () => {
    const help = document.querySelector('#gd > div > button');
    if (help) { const b = document.createElement('button'); b.textContent = 'Take the tour'; b.onclick = () => { help.click(); start(); }; help.before(b); }
  });
})();
