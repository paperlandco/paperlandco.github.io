/* Bloom Studio */
const track = (name, params) => { try { gtag('event', name, params || {}); } catch (e) {} };

/* Shopify. `price` is in AUD: keep it the same as in Shopify and in the pages. Set `checkout` to true
   once the store password is removed and the bag is active: until then orders open an Instagram chat. Set `newsletter` to true once the store password is removed. */
const SHOPIFY = {
  domain: '2yiqce-va.myshopify.com',
  price: 47,
  checkout: false,
  newsletter: false,
  variants: { black: '50927016214787', blue: '50927016247555', pink: '50922112811267', pearl: '50922112844035' }
};
const canBuy = SHOPIFY.checkout && SHOPIFY.price > 0;

const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)} AUD`;
document.querySelectorAll('[data-price]').forEach(e => {
  e.textContent = e.dataset.price === 'pair' ? `Both for ${money(SHOPIFY.price * 2)}` : money(SHOPIFY.price);
});

/* bag pages: order one, or two together */
const bag = document.querySelector('.bag');
if (bag) {
  const get = id => document.getElementById(id), mine = bag.dataset.colour, second = get('pairColour');
  const label = c => c[0].toUpperCase() + c.slice(1);
  const buy = (link, pick) => link.addEventListener('click', () => {
    const colours = pick();
    if (canBuy) {
      link.href = `https://${SHOPIFY.domain}/cart/${colours.map(c => SHOPIFY.variants[c] + ':1').join(',')}`;
      track('begin_checkout', { currency: 'AUD', value: SHOPIFY.price * colours.length, items: colours.map(c => ({ item_id: 'brocade-bag', item_name: 'Brocade Bag', item_variant: c, price: SHOPIFY.price, quantity: 1 })) });
      return;
    }
    track('generate_lead', { lead_source: 'instagram_order', colour: colours.join(',') });
    const text = `Hi! I’d like to order the ${colours.join(' and the ')} brocade bag${colours.length > 1 ? 's' : ''}. Could you tell me the size and delivery cost?`;
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { bag.querySelector('.copied').textContent = 'We copied a message with your choice. Paste it into the chat.'; }, () => {});
  });
  buy(get('orderOne'), () => [mine]);
  buy(get('orderBoth'), () => [mine, second.value]);
  if (canBuy) get('orderNote').textContent = 'Pay securely through Shopify.';
  else ['orderOne', 'orderBoth'].forEach(id => { get(id).target = '_blank'; get(id).rel = 'noopener'; });
  const showPair = () => { get('pairImg').src = `/img/${second.value}-white.jpg`; get('pairName').textContent = `Add the ${label(second.value)} Brocade Bag`; };
  second.addEventListener('change', showPair);
  showPair();   // the browser may restore an earlier choice after Back
}

/* Shop menu: opens on hover with a mouse, on tap or Enter otherwise */
const drop = document.querySelector('.drop');
if (drop) {
  const btn = drop.querySelector('button');
  const set = open => { drop.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  let mouse = false;
  drop.addEventListener('pointerenter', e => { mouse = e.pointerType === 'mouse'; if (mouse) set(true); });
  drop.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { mouse = false; set(false); } });
  btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(true); });
  btn.addEventListener('click', e => set(mouse && e.detail ? true : !drop.classList.contains('open')));
  drop.querySelector('ul').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  drop.addEventListener('focusout', e => { if (e.relatedTarget && !drop.contains(e.relatedTarget)) set(false); });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drop.classList.contains('open')) { set(false); btn.focus(); } });
}

/* newsletter: sign-ups go to the customer list in Shopify */
const news = document.querySelector('.news');
if (news) {
  news.action = `https://${SHOPIFY.domain}/contact#contact_form`;
  news.addEventListener('submit', e => {
    if (SHOPIFY.newsletter) { track('sign_up', { method: 'newsletter' }); return; }
    e.preventDefault();
    news.querySelector('[role=status]').textContent = 'Sign-up isn’t open yet, so your email was not saved. Follow us on Instagram for now.';
  });
}

/* All Products page: the tabs and the filter panel share the same tick boxes */
const goods = document.querySelector('.goods');
if (goods) {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const form = $('#filters'), items = [...goods.children], boxes = all('#filters input'), tabs = all('.tabs button');
  const count = n => `${n} product${n === 1 ? '' : 's'}`;
  function show() {
    const on = boxes.filter(b => b.checked), pick = k => on.filter(b => b.name === k).map(b => b.value);
    const colour = pick('colour'), trim = pick('trim');
    let n = 0;
    items.forEach(i => {
      i.hidden = (colour.length && !colour.includes(i.dataset.colour)) || (trim.length && !trim.includes(i.dataset.trim));
      if (!i.hidden) n++;
    });
    $('.showing b').textContent = count(n);
    $('.none').hidden = n > 0;
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.show ? on.length === 1 && on[0].value === t.dataset.show : !on.length));
  }
  const only = v => { boxes.forEach(b => { b.checked = b.value === v; }); show(); };
  const fromLink = () => only(location.hash.slice(1));
  const setTab = v => { only(v); history.replaceState(null, '', v ? '#' + v : location.pathname); };
  tabs.forEach(t => t.addEventListener('click', () => setTab(t.dataset.show)));
  form.addEventListener('change', () => { history.replaceState(null, '', location.pathname); show(); });
  form.addEventListener('reset', e => { e.preventDefault(); setTab(''); });
  $('.none button').addEventListener('click', () => setTab(''));
  $('.filter').addEventListener('click', e => { form.hidden = !form.hidden; e.currentTarget.setAttribute('aria-expanded', !form.hidden); });
  $('#sort').addEventListener('change', e => {
    const v = e.target.value, name = i => i.querySelector('.name').textContent;
    const list = v ? [...items].sort((a, b) => name(a).localeCompare(name(b)) * (v === 'az' ? 1 : -1)) : items;
    goods.append(...list);
  });
  addEventListener('hashchange', fromLink);
  // the All Products menu link has no #colour, so on this page it needs its own reset
  document.addEventListener('click', e => { const a = e.target.closest('a[href="/shop.html"]'); if (a) { e.preventDefault(); setTab(''); scrollTo(0, 0); } });
  fromLink();
}

/* bag pages: load the 3D bag after the page itself */
const stage = document.querySelector('[data-model]');
if (stage && document.createElement('canvas').getContext('webgl2')) {
  const load3d = () => import('/3d/model-viewer.min.js').then(() => {
    const v = document.createElement('model-viewer');
    const set = {
      src: stage.dataset.model, alt: `3D view: ${stage.querySelector('img').alt}`, 'camera-controls': '', 'disable-zoom': '', 'disable-pan': '',
      'touch-action': 'pan-y', 'interaction-prompt': 'none', 'camera-orbit': '0deg 83deg 118%', 'min-camera-orbit': 'auto 45deg auto', 'max-camera-orbit': 'auto 92deg 130%',
      'environment-image': 'neutral', exposure: '0.78', 'shadow-intensity': '0.6', 'auto-rotate-delay': '1200', 'rotation-per-second': '24deg'
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) set['auto-rotate'] = '';
    for (const k in set) v.setAttribute(k, set[k]);
    v.addEventListener('load', () => { stage.classList.add('ready'); stage.querySelector('.turn').hidden = false; });
    v.addEventListener('error', () => v.remove());
    stage.append(v);
  }).catch(() => {});
  if (document.readyState === 'complete') load3d(); else addEventListener('load', load3d);
}
