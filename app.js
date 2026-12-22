/* Dedi accessories */
const $ = s => document.querySelector(s);
const track = (name, params) => { try { gtag('event', name, params || {}); } catch (e) {} };
const DM = 'https://ig.me/m/dedi.accessories';

/* Shopify: set `price` to the same AUD price as the product in Shopify to turn on checkout.
   While it is null, the form takes orders through Instagram instead. */
const SHOPIFY = {
  domain: '2yiqce-va.myshopify.com',
  price: null,
  variants: { pink: '50922112811267', champagne: '50922112844035' }
};
const canBuy = SHOPIFY.price > 0;
const qty = () => Math.min(20, Math.max(1, parseInt($('#oQty').value, 10) || 1));
const checkoutUrl = () => `https://${SHOPIFY.domain}/cart/${SHOPIFY.variants[$('#oColour').value]}:${qty()}`;

/* hero: swipe or use the dots */
const slider = $('#track'), dots = [...document.querySelectorAll('.dots button')];
dots.forEach((d, i) => d.addEventListener('click', () => slider.scrollTo({ left: i * slider.clientWidth })));
slider.addEventListener('scroll', () => {
  const at = Math.round(slider.scrollLeft / slider.clientWidth);
  dots.forEach((d, i) => i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
}, { passive: true });

/* product cards choose the colour in the order form */
document.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => {
  $('#oColour').value = c.dataset.colour; write();
  track('select_item', { item_variant: c.dataset.colour });
}));

/* order: writes a message, copies it, opens the Instagram chat */
const msg = $('#oMsg'), status = $('#oStatus');
let edited = false;
function write() {
  if (canBuy) { $('#orderForm button').textContent = `Check out, $${(SHOPIFY.price * qty()).toFixed(2)} AUD`; return; }
  if (edited) return;   // never overwrite the visitor's own words
  const n = qty();
  msg.value = `Hi Dedi! I’d like to order ${n} Gấm flower bag${n > 1 ? 's' : ''} in ${$('#oColour').value}. Could you tell me the price, size and delivery to my area?`;
}
msg.addEventListener('input', () => { edited = msg.value.trim() !== ''; });
$('#oColour').addEventListener('change', write);
$('#oQty').addEventListener('input', write);
$('#orderForm').addEventListener('submit', e => {
  e.preventDefault();
  if (canBuy) {
    track('begin_checkout', { currency: 'AUD', value: SHOPIFY.price * qty(), items: [{ item_id: 'gam-flower-bag', item_name: 'Gấm Flower Bag', item_variant: $('#oColour').value, price: SHOPIFY.price, quantity: qty() }] });
    location.href = checkoutUrl();
    return;
  }
  const link = `<a href="${DM}" target="_blank" rel="noopener">Open the chat</a>`;
  const ok = () => { status.innerHTML = `Message copied. Paste it into the Instagram chat. ${link}`; };
  const no = () => { msg.focus(); msg.select(); status.innerHTML = `We couldn’t copy it for you. Copy the selected message, then paste it in the chat. ${link}`; };
  const copying = navigator.clipboard ? navigator.clipboard.writeText(msg.value) : Promise.reject();
  copying.then(ok, no);
  open(DM, '_blank', 'noopener');
  track('generate_lead', { lead_source: 'instagram_order', colour: $('#oColour').value });
});
if (canBuy) {
  $('#order h2').textContent = 'Order yours';
  $('#orderIntro').innerHTML = `$${SHOPIFY.price.toFixed(2)} AUD each. Choose your colour and pay through Shopify. Questions? Message <a href="https://www.instagram.com/dedi.accessories/">@dedi.accessories</a>.`;
  msg.closest('label').remove();
}
write();
