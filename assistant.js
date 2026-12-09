/* ==========================================================================
   Ask Paper Land — on-site customer enquiry assistant
   --------------------------------------------------------------------------
   Loaded by app.js on every page except the game landing page.
   It answers questions about notebooks, paper, shipping, returns and gifts
   from the site's own product data (PRODUCTS in app.js) and Help page facts,
   recommends products, offers the Paper Club and hands anything it can't
   answer to the contact page.

   Two modes:
   - Rules (default): no server, no API key, works on GitHub Pages.
   - AI: set AI_ENDPOINT to a small server you control (for example a
     Cloudflare Worker that holds the API key as a secret). The page POSTs
     {question, history, page} and expects {reply, products, intent, topic}.
     Never put an API key in this file: everything here is public.

   GA4 events (through track() in app.js):
     assistant_open      {page}
     assistant_message   {topic, intent, mode}
     select_item         {item_list_name:'Ask Paper Land', items}
     assistant_handoff   {topic}
     generate_lead       {lead_source:'assistant'}
   ========================================================================== */
(() => {
  if (document.getElementById('askpl')) return;
  const AI_ENDPOINT = '';               // e.g. 'https://ask-paperland.yourname.workers.dev'
  const STORE = 'pl-ask';
  const PAGE = document.body.dataset.page || 'other';

  /* ---------- facts (kept in step with help.html) ---------- */
  const SHIP = `Standard shipping is $9.95 anywhere in Australia and free on orders over $${typeof FREE_SHIP !== 'undefined' ? FREE_SHIP : 60}. Orders leave Adelaide within 1–2 business days and usually arrive in 2–7 business days.`;
  const HARD = 'A5 hardcover, 160 numbered pages of 120gsm ivory paper, lay-flat binding, elastic closure, ribbon marker and back pocket';
  const P = typeof PRODUCTS !== 'undefined' ? PRODUCTS : {};
  const name = id => (typeof titleOf === 'function' ? titleOf(id) : id);
  const url = id => (typeof purl === 'function' ? purl(id) : 'product-' + id + '.html');
  const spec = id => {
    const p = P[id]; if (!p) return '';
    if (p.set) return '3 × A5 hardcover notebooks in a gift box';
    if (p.spiral) return '10 × 10 cm spiral, 80 pages of 100gsm paper, 5mm dot grid';
    if (p.brand) return `${p.fmt}${p.paper ? ', ' + p.paper + ' paper' : ''}, by ${p.brand}`;
    if (id === 'someday') return 'A5 undated planner with monthly and weekly spreads';
    return `${HARD}, ${p.ruling || p.fmt}`;
  };
  const T = (typeof track === 'function') ? track : () => {};

  /* ---------- state (this tab only) ---------- */
  let st = { open: false, msgs: [], joined: false };
  try { st = Object.assign(st, JSON.parse(sessionStorage.getItem(STORE) || '{}')); } catch (e) {}
  const save = () => { try { st.msgs = st.msgs.slice(-24); sessionStorage.setItem(STORE, JSON.stringify(st)); } catch (e) {} };

  /* ---------- styles ---------- */
  const css = `
  #askpl{--ink:#1F1D1B;--paper:#F7F3EE;--line:#E2DACE;--soft:#6d6359;--terra:#C8754F;font-family:inherit}
  #askpl .ap-btn{position:fixed;right:20px;bottom:20px;z-index:58;display:flex;align-items:center;gap:9px;border:0;border-radius:999px;background:var(--ink);color:#fff;padding:10px 16px 10px 10px;font:inherit;font-size:13px;font-weight:600;letter-spacing:.02em;cursor:pointer;box-shadow:0 10px 26px -12px rgba(30,20,10,.55)}
  #askpl .ap-btn i{width:28px;height:28px;border-radius:50%;background:var(--terra);display:grid;place-items:center;font-style:normal;font-weight:700}
  #askpl .ap-btn:focus-visible,#askpl button:focus-visible,#askpl a:focus-visible,#askpl input:focus-visible{outline:2px solid var(--terra);outline-offset:2px}
  #askpl.open .ap-btn{display:none}
  #askpl .ap-panel{position:fixed;right:20px;bottom:20px;z-index:59;width:min(370px,calc(100vw - 24px));height:min(560px,calc(100vh - 40px));background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 24px 60px -24px rgba(30,20,10,.5);display:none;flex-direction:column;overflow:hidden}
  #askpl.open .ap-panel{display:flex}
  #askpl .ap-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line);background:var(--paper)}
  #askpl .ap-head .lg{width:32px;height:32px;border-radius:9px;background:var(--terra);color:#fff;display:grid;place-items:center;font-weight:700}
  #askpl .ap-head b{display:block;font-size:14px}#askpl .ap-head small{font-size:11.5px;color:var(--soft)}
  #askpl .ap-x{margin-left:auto;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:var(--ink);width:36px;height:36px;border-radius:50%}
  #askpl .ap-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:9px}
  #askpl .m{max-width:88%;padding:9px 12px;border-radius:14px;font-size:13.5px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
  #askpl .m.bot{background:var(--paper);border-top-left-radius:4px;align-self:flex-start}
  #askpl .m.me{background:var(--ink);color:#fff;border-top-right-radius:4px;align-self:flex-end}
  #askpl .m a{color:inherit;text-decoration:underline}
  #askpl .pc{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;text-decoration:none;color:var(--ink);align-self:flex-start;width:88%;background:#fff}
  #askpl .pc:hover{border-color:var(--ink)}
  #askpl .pc .sw{width:30px;height:40px;flex:none;overflow:hidden;border-radius:2px 5px 5px 2px;position:relative;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
  #askpl .pc .sw::after{content:'';position:absolute;top:0;bottom:0;right:18%;width:3px;background:#1b1a19;opacity:.85}
  #askpl .pc .sw img{width:100%;height:100%;object-fit:cover}#askpl .pc .sw:has(img)::after{display:none}
  #askpl .pc b{display:block;font-size:13px}#askpl .pc span{font-size:11.5px;color:var(--soft)}
  #askpl .pc .pr{margin-left:auto;font-weight:600;font-size:12.5px;color:var(--ink);white-space:nowrap}
  #askpl .chips{display:flex;gap:6px;padding:8px 12px 0;overflow-x:auto;scrollbar-width:none}#askpl .chips::-webkit-scrollbar{display:none}
  #askpl .chip{flex:none;border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 11px;font:inherit;font-size:12px;cursor:pointer;color:var(--ink)}
  #askpl .chip:hover{border-color:var(--ink)}
  #askpl form.ap-ask{display:flex;gap:8px;padding:10px 12px 12px}
  #askpl form.ap-ask input{flex:1;min-width:0;border:1px solid var(--line);border-radius:999px;padding:10px 14px;font:inherit;font-size:16px}
  #askpl form.ap-ask button{border:0;background:var(--ink);color:#fff;border-radius:999px;padding:0 16px;font:inherit;font-weight:600;font-size:13px;cursor:pointer}
  #askpl .lead{align-self:flex-start;width:88%;border:1px dashed var(--terra);border-radius:12px;padding:10px;font-size:13px}
  #askpl .lead form{display:flex;gap:6px;margin-top:6px}
  #askpl .lead input{flex:1;min-width:0;border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;font-size:16px}
  #askpl .lead button{border:0;background:var(--terra);color:#fff;border-radius:8px;padding:0 12px;font:inherit;font-weight:600;font-size:12.5px;cursor:pointer}
  #askpl .ap-note{font-size:10.5px;color:var(--soft);text-align:center;padding:0 12px 8px}
  @media (max-width:760px){
    #askpl .ap-btn{right:14px;bottom:14px;padding:8px;}
    #askpl .ap-btn span{display:none}
    body[data-page="product"] #askpl .ap-btn{bottom:84px}
    #askpl .ap-panel{right:0;bottom:0;width:100vw;height:calc(100dvh - 56px);border-radius:18px 18px 0 0;z-index:66}
  }
  @media (prefers-reduced-motion:reduce){#askpl *{transition:none!important}}`;
  const styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

  /* ---------- markup ---------- */
  const root = document.createElement('div'); root.id = 'askpl';
  root.innerHTML = `
    <button class="ap-btn" type="button" aria-haspopup="dialog" aria-controls="apPanel"><i aria-hidden="true">P</i><span>Ask Paper Land</span></button>
    <section class="ap-panel" id="apPanel" role="dialog" aria-label="Ask Paper Land">
      <div class="ap-head"><div class="lg" aria-hidden="true">P</div><div><b>Ask Paper Land</b><small>Notebooks, paper, shipping and gifts</small></div><button class="ap-x" type="button" aria-label="Close chat">×</button></div>
      <div class="ap-msgs" aria-live="polite"></div>
      <div class="chips"></div>
      <form class="ap-ask"><input type="text" autocomplete="off" placeholder="Ask about a notebook…" aria-label="Your question" maxlength="300"><button type="submit">Send</button></form>
      <div class="ap-note">Automatic answers from our product and help pages. For orders, use the <a href="contact.html">contact form</a>.</div>
    </section>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s), msgs = $('.ap-msgs');

  /* ---------- rendering ---------- */
  const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };
  function bubble(who, text, links) {
    const d = document.createElement('div'); d.className = 'm ' + who; d.textContent = text;
    (links || []).forEach(([label, href]) => { d.append(' '); const a = document.createElement('a'); a.href = href; a.textContent = label; d.append(a); });
    msgs.appendChild(d); scroll(); return d;
  }
  function card(id) {
    const p = P[id]; if (!p) return;
    const a = document.createElement('a'); a.className = 'pc'; a.href = url(id);
    const sw = document.createElement('i'); sw.className = 'sw'; sw.setAttribute('aria-hidden', 'true');
    if (p.imgs && p.imgs[0]) { const im = document.createElement('img'); im.src = p.imgs[0]; im.alt = ''; im.loading = 'lazy'; sw.appendChild(im); }
    else sw.style.background = (p.set && P[p.set[0]] ? P[p.set[0]].bg : p.spiral ? '#B9C6DA' : p.bg) || '#E8E0D2';
    const t = document.createElement('div'); const b = document.createElement('b'); b.textContent = name(id); const s = document.createElement('span'); s.textContent = p.fmt || '';
    t.append(b, s);
    const pr = document.createElement('span'); pr.className = 'pr'; pr.textContent = '$' + p.price;
    a.append(sw, t, pr);
    a.addEventListener('click', () => T('select_item', { item_list_name: 'Ask Paper Land', items: [{ item_id: id, item_name: name(id), price: p.price }] }));
    msgs.appendChild(a); scroll();
  }
  function render(m) {
    if (m.who === 'cards') { m.ids.forEach(card); return; }
    if (m.who === 'lead') { leadBox(true); return; }
    bubble(m.who, m.text, m.links);
  }
  function push(m) { st.msgs.push(m); save(); render(m); }

  function leadBox(restoring) {
    if (st.joined || root.querySelector('.lead')) return;
    if (!restoring) { st.msgs.push({ who: 'lead' }); save(); }
    const w = document.createElement('div'); w.className = 'lead';
    w.innerHTML = '<b>Join the Paper Club?</b> New notebooks and writing guides, one slow email a month.<form><input type="email" required placeholder="you@example.com" aria-label="Email address"><button type="submit">Join</button></form>';
    w.querySelector('form').addEventListener('submit', e => {
      e.preventDefault(); st.joined = true; save();
      T('generate_lead', { lead_source: 'assistant' });
      w.textContent = 'Thanks — welcome to the Paper Club.';
    });
    msgs.appendChild(w); scroll();
  }

  /* ---------- understanding a question ---------- */
  const has = (t, re) => re.test(t);
  const byKw = [];
  Object.keys(P).forEach(id => {
    const p = P[id];
    [p.name, p.short, p.title, id.replace(/-/g, ' ')].filter(Boolean).forEach(k => byKw.push([String(k).toLowerCase(), id]));
  });
  byKw.sort((a, b) => b[0].length - a[0].length);
  const mentioned = t => { const out = []; byKw.forEach(([k, id]) => { if (k.length > 3 && t.includes(k) && !out.includes(id)) out.push(id); }); return out.slice(0, 2); };
  const under = t => { const m = t.match(/(?:under|below|less than|max|<)\s*\$?\s*(\d{1,3})/); return m ? +m[1] : null; };

  function rules(q) {
    const t = q.toLowerCase();
    const r = { reply: '', products: [], intent: 'answer', topic: 'general', links: [] };
    const hand = (topic, msg) => { r.intent = 'handoff'; r.topic = topic; r.reply = msg; r.links = [['Open the contact form', 'contact.html']]; return r; };
    if (has(t, /\b(order|tracking|track my|where is my|refund|damaged|broken|faulty|cancel|complain)/)) return hand('order', "That one needs a person. Send Nam the details through the contact form and he'll reply by email.");
    if (has(t, /wholesale|stockist|stock your|my shop|bulk|\b\d{2,}\s*(notebooks|units|copies)/)) return hand('wholesale', 'For wholesale or bulk orders, choose "Wholesale" on the contact form and Nam will get back to you.');
    if (has(t, /international|overseas|outside australia|ship to (nz|new zealand|us|usa|uk|vietnam)/)) { r.topic = 'shipping'; r.reply = 'Not yet: we ship within Australia only. Join the Paper Club to hear when that changes.'; return r; }
    if (has(t, /ship|deliver|postage|post\b|how long|arrive|dispatch/)) { r.topic = 'shipping'; r.reply = SHIP; return r; }
    if (has(t, /return|exchange|send back/)) { r.topic = 'returns'; r.reply = 'Unused items in original condition can be returned within 30 days of delivery, and faulty items are always replaced free. Use the contact form with your order number for return instructions.'; r.links = [['Contact form', 'contact.html']]; return r; }
    if (has(t, /bleed|ghost|fountain|ink|gsm|paper (weight|quality)|pen|marker|thick/)) { r.topic = 'paper'; r.reply = 'Our A5 hardcovers use 120gsm ivory paper, tested with gel pens, ballpoints, pencils and fine fountain pens. Very wet markers may show through, so test on the last page first. Pocket Notes uses 100gsm, and the Crabit notebooks 130gsm.'; return r; }
    if (has(t, /difference|which ruling|dot grid or|lined or|plain or/)) { r.topic = 'ruling'; r.reply = 'Dot grid is the most flexible, great for bullet journals and layouts. Lined is best for long writing. Plain is for sketching and lettering.'; return r; }
    if (has(t, /wrap|gift box|card|note with/)) { r.topic = 'gifts'; r.reply = 'Our gift sets come in a kraft gift box. For single notebooks, add a note at checkout and we include a handwritten card.'; r.products = ['saigon-set', 'arvo-set']; r.intent = 'recommend'; return r; }
    if (has(t, /dated|undated|planner|diary|calendar|schedule|plan /)) { r.topic = 'planning'; r.intent = 'recommend'; r.reply = 'Someday is our undated A5 planner with monthly and weekly spreads, so you can start any month and skip weeks without wasting pages.'; r.products = ['someday']; return r; }
    if (has(t, /gift|present|christmas|birthday|friend|mum|dad|teacher/)) { r.topic = 'gifts'; r.intent = 'recommend'; const mx = under(t); if (mx && mx < 89) { r.reply = `For a gift under $${mx}, a single A5 notebook ($34) or Pocket Notes ($14) works well; the boxed sets are $89.`; r.products = ['iced-coffee', 'pocket-notes']; } else { r.reply = 'The boxed sets are the easiest gift: three A5 hardcovers in a kraft box for $89, saving $13. Pocket Notes ($14) fits a stocking.'; r.products = ['saigon-set', 'arvo-set']; } return r; }
    const ids = mentioned(t);
    if (ids.length) { r.topic = 'product'; r.intent = 'recommend'; r.products = ids; r.reply = ids.map(id => `${name(id)}: ${spec(id)}, $${P[id].price} AUD.`).join('\n'); return r; }
    const max = under(t);
    if (max) { const list = Object.keys(P).filter(id => P[id].price <= max && !P[id].soon).sort((a, b) => P[b].price - P[a].price); r.topic = 'budget'; if (list.length) { r.intent = 'recommend'; r.products = list.slice(0, 2); r.reply = `${list.length} item${list.length > 1 ? 's' : ''} cost $${max} or less. Here are two:`; } else r.reply = `Nothing is under $${max} at the moment; Pocket Notes is our smallest at $${P['pocket-notes'] ? P['pocket-notes'].price : 14}.`; return r; }
    if (has(t, /lined|uni|lecture|study|class|school|notes|essay|writing/)) { r.topic = 'study'; r.intent = 'recommend'; r.reply = 'For lecture notes and long writing, a lined A5 is easiest to write fast on. Street Food and Brekkie have 7mm lines and 160 pages.'; r.products = ['street-food', 'brekkie']; return r; }
    if (has(t, /dot|bullet|journal|bujo|habit/)) { r.topic = 'journaling'; r.intent = 'recommend'; r.reply = 'For bullet journaling, a 5mm dot grid gives structure without lines. Iced Coffee and Arvo are our dot-grid A5s.'; r.products = ['iced-coffee', 'arvo']; return r; }
    if (has(t, /sketch|draw|plain|doodle|letter|art/)) { r.topic = 'sketching'; r.intent = 'recommend'; r.reply = 'Cuppa has plain 120gsm pages for sketching and lettering. Pocket Notes is a small dot-grid spiral for quick doodles.'; r.products = ['cuppa', 'pocket-notes']; return r; }
    if (has(t, /small|pocket|spiral|portable|travel|bag/)) { r.topic = 'small'; r.intent = 'recommend'; r.reply = 'Pocket Notes is our only spiral notebook: 10 × 10 cm with 80 pages of dot grid, $14.'; r.products = ['pocket-notes']; return r; }
    if (has(t, /grid|square/)) { r.topic = 'grid'; r.intent = 'recommend'; r.reply = 'For square grid pages, try the Crabit Coffee Beans notebooks, 130gsm paper at $24.'; r.products = Object.keys(P).filter(id => /grid/i.test(P[id].fmt || '') && !/dot/i.test(P[id].fmt || '')).slice(0, 2); return r; }
    if (has(t, /coffee|crabit|vietnam/)) { r.topic = 'crabit'; r.intent = 'recommend'; r.reply = 'Crabit is a Vietnamese notebook brand we stock, with coffee-themed covers from $22.'; r.products = Object.keys(P).filter(id => P[id].brand === 'Crabit').slice(0, 2); return r; }
    if (has(t, /which|recommend|best|choose|suggest|help me pick|what should/)) { r.topic = 'choosing'; r.intent = 'clarify'; r.reply = 'Happy to help. What will you use it for most?'; r.chips = ['Study notes', 'Journaling', 'Sketching', 'Planning', 'A gift']; return r; }
    if (has(t, /price|cost|how much|cheap/)) { r.topic = 'price'; r.reply = 'Paper Land A5 notebooks are $34, the Someday planner $42, Pocket Notes $14 and the gift sets $89. Crabit notebooks are $22–$24.'; return r; }
    if (has(t, /^(hi|hello|hey|g'day|xin chào|chào)\b/)) { r.topic = 'greeting'; r.reply = 'Hi! Ask me about a notebook, paper and pens, shipping, returns or gifts.'; return r; }
    r.intent = 'other'; r.reply = "I'm not sure about that one. The Help page covers shipping, returns and our notebooks, or you can ask Nam directly."; r.links = [['Help page', 'help.html#faq'], ['Contact form', 'contact.html']];
    return r;
  }

  async function ai(q) {
    if (!AI_ENDPOINT) return null;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
      const res = await fetch(AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ question: q, page: PAGE, history: st.msgs.filter(m => m.who === 'me' || m.who === 'bot').slice(-8).map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.text })) }) });
      clearTimeout(to);
      if (!res.ok) return null;
      const j = await res.json();
      if (!j || typeof j.reply !== 'string') return null;
      return { reply: j.reply.slice(0, 900), products: Array.isArray(j.products) ? j.products.filter(id => P[id]).slice(0, 2) : [], intent: j.intent || 'answer', topic: j.topic || 'general', links: j.intent === 'handoff' ? [['Open the contact form', 'contact.html']] : [] };
    } catch (e) { return null; }
  }

  let asked = 0, busy = false;
  async function ask(q) {
    q = String(q || '').trim().slice(0, 300); if (!q || busy) return;
    busy = true; push({ who: 'me', text: q }); asked++;
    const typing = bubble('bot', '…');
    let r = await ai(q); const mode = r ? 'ai' : 'rules';
    if (!r) r = rules(q);
    typing.remove();
    push({ who: 'bot', text: r.reply, links: r.links });
    if (r.products && r.products.length) push({ who: 'cards', ids: r.products });
    setChips(r.chips);
    T('assistant_message', { topic: r.topic, intent: r.intent, mode });
    if (r.intent === 'handoff') T('assistant_handoff', { topic: r.topic });
    if ((r.intent === 'recommend' || asked >= 3) && r.intent !== 'handoff') setTimeout(() => leadBox(false), 300);
    busy = false;
  }

  const START = { product: ['Will a fountain pen bleed?', 'Shipping cost?', 'Is there a lined one?', 'Gift wrapping?'],
                  def: ['Which notebook for uni notes?', 'Shipping cost?', 'A gift under $90', 'Will a fountain pen bleed?', 'Returns'] };
  function setChips(list) {
    const box = $('.chips'); box.textContent = '';
    (list || (PAGE === 'product' ? START.product : START.def)).forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c; b.onclick = () => ask(c); box.appendChild(b); });
  }

  /* ---------- open / close ---------- */
  function open(fromUser) {
    root.classList.add('open'); st.open = true; save();
    if (!st.msgs.length) {
      const here = PAGE === 'product' && document.body.dataset.handle && P[document.body.dataset.handle] ? ` about the ${name(document.body.dataset.handle)}` : '';
      push({ who: 'bot', text: `Hi! I can answer questions${here}, help you choose a notebook, or check shipping and returns.` });
    }
    if (fromUser) T('assistant_open', { page: PAGE });
    setTimeout(() => $('.ap-ask input').focus({ preventScroll: true }), 50);
  }
  function close() { root.classList.remove('open'); st.open = false; save(); $('.ap-btn').focus({ preventScroll: true }); }
  $('.ap-btn').addEventListener('click', () => open(true));
  $('.ap-x').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) close(); });
  $('.ap-ask').addEventListener('submit', e => { e.preventDefault(); const i = $('.ap-ask input'); const q = i.value; i.value = ''; ask(q); });

  st.msgs.forEach(render); setChips();
  if (st.open && window.innerWidth > 760) open(false);
})();
