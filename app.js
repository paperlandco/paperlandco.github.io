/* Dedi accessories */
const track = (name, params) => { try { gtag('event', name, params || {}); } catch (e) {} };

/* Shopify. Set `price` to the same AUD price as in Shopify to turn on checkout: until then the
   bags open an Instagram chat. Set `newsletter` to true once the store password is removed. */
const SHOPIFY = {
  domain: '2yiqce-va.myshopify.com',
  price: null,
  newsletter: false,
  variants: { black: '50927016214787', blue: '50927016247555', pink: '50922112811267', pearl: '50922112844035' }
};
const canBuy = SHOPIFY.price > 0;

document.querySelectorAll('.card').forEach(c => {
  const colour = c.dataset.colour;
  if (canBuy) {
    c.href = `https://${SHOPIFY.domain}/cart/${SHOPIFY.variants[colour]}:1`;
    c.querySelector('.buy').textContent = `Buy, $${SHOPIFY.price.toFixed(2)} AUD`;
  }
  c.addEventListener('click', () => canBuy
    ? track('begin_checkout', { currency: 'AUD', value: SHOPIFY.price, items: [{ item_id: 'brocade-bag', item_name: 'Brocade Bag', item_variant: colour, price: SHOPIFY.price, quantity: 1 }] })
    : track('generate_lead', { lead_source: 'instagram_order', colour }));
});

/* Shop menu: opens on hover with a mouse, on tap or Enter otherwise */
const drop = document.querySelector('.drop');
if (drop) {
  const btn = drop.querySelector('button');
  const set = open => { drop.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  let mouse = false;
  drop.addEventListener('pointerenter', e => { mouse = e.pointerType === 'mouse'; if (mouse) set(true); });
  drop.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { mouse = false; set(false); } });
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
