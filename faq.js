// FAQ, written the way you'd explain the app to a friend.
(() => {
  const FAQ = [
    ['Getting going', [
      ['I just opened this. What do I do?', 'Just draw. The whole screen is your paper, with a finger, pen or mouse. There’s nothing to set up and no account to make.'],
      ['I messed up. Help!', 'No stress. Hit undo at the top left. To rub out bits, pick the eraser. Hold the eraser if you want to wipe the whole page, and undo brings it back.'],
      ['How do I get a fresh page?', 'On a phone, swipe with four fingers. On a computer, press N. Your old page waits in the little stack in the corner, so slide or scroll on it to go back.'],
      ['I zoomed off and lost my drawing.', 'It’s still there. Tap “Go back to content” if you see it, or zoom out: pinch on a phone, scroll on a computer.'],
      ['Where are the shapes and fonts?', 'Shapes have their own button (look under More on small screens). For fonts, tap A and pick one. Skip the list and you get the usual handwriting.']]],
    ['Your drawings', [
      ['Do I need to hit save?', 'Nope. It saves as you go, inside this browser on this device.'],
      ['Can I lose my stuff?', 'Honestly, yes. Clearing your browser data wipes it, private windows forget it when closed, and Safari can clear sites you haven’t opened in a while. If something matters, open the Download menu and choose “Back up all pages”.'],
      ['How do I move to another phone or laptop?', 'Nothing syncs by itself. Make a backup here, send that file over, then choose “Restore backup” there. You can add those pages to yours or replace yours.'],
      ['How do I send someone a picture?', 'Open the Download menu. You’ll find PNG, JPG, SVG and PDF, plus “Copy image” where your browser allows it.']]],
    ['Privacy and safety', [
      ['Can you see what I draw?', 'No. The app doesn’t upload your drawings. They only leave your device when you download, copy or share them.'],
      ['So does anything go online at all?', 'A bit, like any website. The place hosting the app gets the usual visit info, such as your IP address, and so does Google when the extra fonts load. Neither is sent your drawings.'],
      ['Is it password protected?', 'No, so be careful on shared devices. Anyone using your unlocked browser can open your pages. “Lock” only stops an item being moved or edited by accident.'],
      ['Is the backup file private?', 'Treat it like a photo album. It isn’t encrypted, and it holds every page, photos included. Only send it to people you trust.'],
      ['I’m on a borrowed computer. How do I clean up?', 'Save what you want first, then clear this site’s data in the browser settings. That removes everything Sketchpad kept there. Also delete any files you downloaded.']]],
    ['Apps and updates', [
      ['Does it work without internet?', 'Yes, once you’ve opened it online. The extra fonts need a second online visit before they’re saved.'],
      ['Can I put it on my home screen?', 'Yep. Use “Install now” if you see it. On an iPhone, open it in Safari, tap Share, then “Add to Home Screen”.'],
      ['It says there’s an update. Should I?', 'Go for it when you’re ready. Your pages are saved before it reloads, and “Later” is totally fine.']]]
  ];
  const FAQ_BN = [
    ['শুরু করা যাক', [
      ['মাত্র খুললাম, এখন কী করব?', 'আঁকা শুরু করুন। পুরো স্ক্রিনটাই আপনার কাগজ। আঙুল, পেন বা মাউস, যা খুশি। কোনো সেটআপ বা অ্যাকাউন্ট লাগে না।'],
      ['ভুল হয়ে গেছে!', 'চিন্তা নেই। উপরে বাঁ দিকের আনডু চাপুন। কিছুটা মুছতে ইরেজার নিন। পুরো পেজ মুছতে ইরেজার চেপে ধরুন, আনডু করলে আবার ফিরে আসবে।'],
      ['নতুন পেজ কীভাবে পাব?', 'ফোনে চার আঙুলে সোয়াইপ করুন, কম্পিউটারে N চাপুন। আগের পেজ কোণের স্ট্যাকে থাকে, স্লাইড বা স্ক্রল করে ফিরে যান।'],
      ['জুম করে আঁকাটা হারিয়ে ফেলেছি।', 'হারায়নি। “আঁকায় ফিরে যান” দেখলে চাপুন, অথবা জুম আউট করুন: ফোনে পিঞ্চ, কম্পিউটারে স্ক্রল।'],
      ['শেপ আর ফন্ট কোথায়?', 'শেপের আলাদা বাটন আছে (ছোট স্ক্রিনে “আরও” মেনুতে)। ফন্টের জন্য A চেপে একটি বেছে নিন। না বাছলে আগের হাতের লেখাই থাকবে।']]],
    ['আপনার আঁকা', [
      ['সেভ বাটন চাপতে হয়?', 'না। আঁকতে আঁকতেই এই ডিভাইসের এই ব্রাউজারে সেভ হয়ে যায়।'],
      ['আমার কাজ কি হারাতে পারে?', 'সত্যি বলতে, পারে। ব্রাউজারের ডেটা মুছলে সব চলে যায়, প্রাইভেট উইন্ডো বন্ধ করলেও। অনেক দিন না খুললে Safari-ও মুছে দিতে পারে। দরকারি হলে ডাউনলোড মেনু থেকে “সব পেজ ব্যাকআপ করুন” চাপুন।'],
      ['অন্য ফোন বা ল্যাপটপে নেব কীভাবে?', 'নিজে থেকে সিঙ্ক হয় না। এখানে ব্যাকআপ নিন, ফাইলটা পাঠান, ওখানে রিস্টোর করুন। আগের পেজের সাথে যোগ করতে বা বদলে দিতে পারবেন।'],
      ['কাউকে ছবি পাঠাব কীভাবে?', 'ডাউনলোড মেনু খুলুন। PNG, JPG, SVG ও PDF আছে, ব্রাউজার সাপোর্ট করলে “ছবি কপি করুন”-ও।']]],
    ['প্রাইভেসি ও নিরাপত্তা', [
      ['আমি কী আঁকি, আপনারা দেখতে পান?', 'না। অ্যাপ আপনার আঁকা আপলোড করে না। আপনি ডাউনলোড, কপি বা শেয়ার করলেই কেবল তা ডিভাইসের বাইরে যায়।'],
      ['তাহলে অনলাইনে কিছুই যায় না?', 'যেকোনো ওয়েবসাইটের মতো অল্প কিছু যায়। যে সার্ভারে অ্যাপটি রাখা আছে সেটি, আর বাড়তি ফন্ট লোডের সময় Google, আপনার IP ঠিকানার মতো সাধারণ তথ্য পায়। আঁকা পায় না।'],
      ['পাসওয়ার্ড আছে?', 'নেই, তাই শেয়ার করা ডিভাইসে সাবধান। আনলক করা ব্রাউজার যে-ই ব্যবহার করুক, পেজ খুলতে পারবে। “লক” শুধু ভুল করে সরানো বা এডিট হওয়া আটকায়।'],
      ['ব্যাকআপ ফাইল কি গোপন থাকে?', 'এটাকে ফটো অ্যালবামের মতো ভাবুন। ফাইলটি এনক্রিপ্ট করা নয়, ছবিসহ সব পেজ থাকে। শুধু বিশ্বস্ত মানুষকে দিন।'],
      ['ধার করা কম্পিউটার, পরিষ্কার করব কীভাবে?', 'আগে দরকারি জিনিস সেভ করুন, তারপর ব্রাউজার সেটিংস থেকে এই সাইটের ডেটা মুছুন। ডাউনলোড করা ফাইলও মুছতে ভুলবেন না।']]],
    ['অ্যাপ ও আপডেট', [
      ['ইন্টারনেট ছাড়া চলে?', 'হ্যাঁ, একবার অনলাইনে খোলার পর। বাড়তি ফন্ট সেভ হতে আরেকবার অনলাইনে খুলতে হয়।'],
      ['হোম স্ক্রিনে রাখা যায়?', 'যায়। “ইনস্টল করুন” দেখলে চাপুন। আইফোনে Safari-তে খুলে Share, তারপর “Add to Home Screen” চাপুন।'],
      ['আপডেট এসেছে বলছে, দেব?', 'সুবিধামতো দিন। রিলোডের আগে পেজ সেভ হয়, আর “পরে” চাপলেও সমস্যা নেই।']]]
  ];
  let box, back;
  const el = (tag, text, cls) => { const x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; };
  function close() { box.remove(); box = null; removeEventListener('keydown', keys, true); if (back) back.focus(); }
  function keys(e) { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } }   // app shortcuts stay off while reading
  function slide(d, open) {                                // height and fade, eased both ways
    const p = d.lastElementChild; p.getAnimations().forEach(a => a.cancel()); d.classList.toggle('on', open); d.open = true;
    const full = { height: p.scrollHeight + 'px', opacity: .8, marginBottom: '12px' }, none = { height: '0px', opacity: 0, marginBottom: '0px' };
    const a = p.animate(open ? [none, full] : [full, none], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300, easing: 'ease-in-out', fill: open ? 'none' : 'forwards' });
    if (!open) a.onfinish = () => { d.open = false; a.cancel(); };
  }
  function open() {
    if (box) return; back = document.activeElement;
    box = el('div'); box.id = 'fq';
    const card = el('div'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'FAQ');
    const search = el('input'); search.type = 'search'; search.placeholder = 'What’s bugging you?'; search.setAttribute('aria-label', 'Search the FAQ');
    const list = el('div', '', 'list'), none = el('p', 'Hmm, nothing on that. Try a simpler word, like “save” or “font”.'), done = el('button', 'Got it');
    (document.documentElement.lang === 'bn' ? FAQ_BN : FAQ).forEach(([title, items]) => {
      const sec = el('section'); sec.append(el('h3', title));
      items.forEach(([q, a]) => { const d = el('details'), s = el('summary', q); d.append(s, el('p', a)); sec.append(d);
        s.onclick = e => { e.preventDefault(); const open = !d.classList.contains('on'); if (open) list.querySelectorAll('details.on').forEach(o => slide(o, false)); slide(d, open); };
      });
      list.append(sec);
    });
    none.hidden = true; list.append(none);
    search.oninput = () => {
      const words = search.value.toLowerCase().split(/\s+/).filter(Boolean); let any = false;
      list.querySelectorAll('section').forEach(sec => {
        let shown = 0;
        sec.querySelectorAll('details').forEach(d => { d.hidden = !words.every(w => d.textContent.toLowerCase().includes(w)); if (!d.hidden) shown++; });
        sec.hidden = !shown; any = any || !!shown;
      });
      none.hidden = any;
    };
    done.onclick = close; box.onclick = e => { if (e.target === box) close(); };
    card.append(el('h2', 'Ask away'), search, list, done); box.append(card); document.body.append(box);
    addEventListener('keydown', keys, true); done.focus();
  }
  document.getElementById('faqb').onclick = open;
})();
