// One-time welcome for new visitors: motion preview, language choice, then tour or straight to drawing.
(() => {
  const T = {
    en: { h: 'Welcome to Sketchpad', p: 'A fresh page for quick ideas. Draw, write and add shapes.', chips: ['No sign-up', 'Works offline', 'Saves itself'], lang: 'Choose your language', go: 'Take a quick tour', skip: 'Start drawing', play: 'Play video', pause: 'Pause video', on: 'Turn sound on', off: 'Turn sound off' },
    bn: { h: 'Sketchpad-এ স্বাগতম', p: 'ঝটপট ভাবনার জন্য একটি নতুন পাতা। আঁকুন, লিখুন, শেপ যোগ করুন।', chips: ['অ্যাকাউন্ট লাগে না', 'অফলাইনে চলে', 'নিজে থেকেই সেভ'], lang: 'ভাষা বেছে নিন', go: 'ছোট ট্যুর দেখুন', skip: 'আঁকা শুরু করুন', play: 'ভিডিও চালান', pause: 'ভিডিও থামান', on: 'সাউন্ড চালু করুন', off: 'সাউন্ড বন্ধ করুন' }
  };
  const mark = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch (e) { return null; } };

  // [start second, English, Bangla]: captions follow the video, in whichever language is picked
  const CUES = [[0, "", ""], [4.4, "Take class notes", "ক্লাস নোট লিখুন"], [7.0, "Highlight what matters", "দরকারি অংশ হাইলাইট করুন"], [9.4, "Rough sketch to clean shape", "খসড়া আঁকা থেকে নিখুঁত শেপ"], [13.6, "Mark up maps", "ম্যাপে দাগ দিন"], [18.1, "Decorate with doodles", "ডুডল দিয়ে সাজান"], [20.5, "New page: N or four-finger swipe", "নতুন পেজ: N বা চার আঙুলে সোয়াইপ"], [24.7, "Dark mode and export", "ডার্ক মোড ও এক্সপোর্ট"], [26.4, "", ""]];
  function show() {
    const saved = document.documentElement.lang === 'bn' ? 'bn' : 'en';
    let lang = saved === 'bn' || /^bn\b/i.test(navigator.language) ? 'bn' : 'en';
    const w = document.createElement('div'); w.id = 'wel';
    w.innerHTML = '<div class="wc" role="dialog" aria-modal="true" aria-labelledby="welH">' +
      '<figure><video muted loop playsinline preload="auto" poster="welcome-poster.jpg?v=4" aria-hidden="true"><source src="welcome.mp4?v=4" type="video/mp4"></video><span class="wcap" aria-live="off"></span><u></u><button class="ws"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="x" d="m16.5 9.5 5 5m0-5-5 5"/><path class="o" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg></button><button class="wp"></button></figure>' +
      '<div class="wb"><h2 id="welH"></h2><p></p><ul><li></li><li></li><li></li></ul>' +
      '<div class="wl" role="radiogroup"><i></i><button role="radio" data-l="en" lang="en">English</button><button role="radio" data-l="bn" lang="bn">বাংলা</button></div>' +
      '<button class="wgo"></button><button class="wskip"></button></div></div>';
    document.body.append(w);
    const q = s => w.querySelector(s), video = q('video'), pp = q('.wp'), slide = q('.wl'), radios = [...slide.querySelectorAll('button')];

    const icon = () => { const on = !video.paused; pp.textContent = on ? '❚❚' : '▶'; pp.setAttribute('aria-label', T[lang][on ? 'pause' : 'play']); };
    video.muted = true; video.onplay = video.onpause = icon;
    pp.onclick = () => video.paused ? video.play() : video.pause();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(icon);

    const ws = q('.ws');                                    // browsers only autoplay muted, so sound is the person's choice
    const sound = () => { ws.classList.toggle('on', !video.muted); ws.setAttribute('aria-label', T[lang][video.muted ? 'on' : 'off']); };
    ws.onclick = () => { video.muted = !video.muted; if (!video.muted && video.paused) video.play(); sound(); };
    function pick(l) {
      lang = l; const t = T[l]; w.lang = l;
      q('h2').textContent = t.h; q('p').textContent = t.p; w.querySelectorAll('li').forEach((li, n) => li.textContent = t.chips[n]);
      q('.wgo').textContent = t.go; q('.wskip').textContent = t.skip; slide.setAttribute('aria-label', t.lang); slide.dataset.v = l;
      radios.forEach(r => { const on = r.dataset.l === l; r.setAttribute('aria-checked', on); r.tabIndex = on ? 0 : -1; });
      icon(); caption(); sound();
    }
    const cap = q('.wcap'), bar = q('figure u');
    function caption() {
      const c = [...CUES].reverse().find(x => video.currentTime >= x[0]), s = c ? c[lang === 'bn' ? 2 : 1] : '';
      bar.style.width = (video.currentTime / (video.duration || 1) * 100) + '%';
      if (cap.textContent === s) return;
      cap.textContent = s; cap.hidden = !s; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
    }
    video.ontimeupdate = caption; cap.hidden = true;
    let downX = null;
    slide.onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.l); };
    slide.onpointerdown = e => { downX = e.clientX; };
    slide.onpointerup = e => { if (downX !== null && Math.abs(e.clientX - downX) > 30) pick(e.clientX > downX ? 'bn' : 'en'); downX = null; };

    function done(tour) {
      removeEventListener('keydown', keys, true); video.pause(); w.remove();
      if (lang === saved) { if (tour) window.startTour(); return; }
      mark(localStorage, 'sketchpad:lang', lang); if (tour) mark(sessionStorage, 'sketchpad:tour-next', '1'); location.reload();
    }
    function keys(e) {                                      // app shortcuts stay off while the welcome is open
      e.stopImmediatePropagation();
      if (e.key === 'Escape') done(false);
      else if (/^Arrow(Left|Right)$/.test(e.key) && slide.contains(document.activeElement)) { e.preventDefault(); pick(lang === 'en' ? 'bn' : 'en'); slide.querySelector('[aria-checked=true]').focus(); }
      else if (e.key === 'Tab') { e.preventDefault(); const f = [...w.querySelectorAll('button')].filter(b => b.tabIndex >= 0); f[(f.indexOf(document.activeElement) + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
    }
    w.onclick = e => { if (e.target === w) done(false); };   // outside the card means start drawing
    q('.wgo').onclick = () => done(true); q('.wskip').onclick = () => done(false);
    addEventListener('keydown', keys, true); pick(lang); q('.wgo').focus({ preventScroll: true });
  }

  addEventListener('load', () => {
    if (mark(sessionStorage, 'sketchpad:tour-next')) { try { sessionStorage.removeItem('sketchpad:tour-next'); } catch (e) {} return setTimeout(window.startTour, 400); }
    setTimeout(() => {
      try {                                                 // shown once ever: remembered the moment it appears
        if (localStorage.getItem('sketchpad:welcomed') || localStorage.getItem('sketchpad:tour')) return;
        if (!document.getElementById('stack').hidden || document.getElementById('hint').classList.contains('off')) return;
        localStorage.setItem('sketchpad:welcomed', '1');
      } catch (e) { return; }
      show();
    }, 600);
  });
})();
