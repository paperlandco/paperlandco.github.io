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
