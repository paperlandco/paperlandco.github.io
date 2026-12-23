# Bloom Studio

One-page website for the brocade bag by [@dedi.accessories](https://www.instagram.com/dedi.accessories/).

| File | What it is |
|---|---|
| `index.html` | The whole shop page |
| `shop.html` | All Products page, with tabs, filter and sort |
| `black-brocade-bag.html`, `blue-…`, `pink-…`, `pearl-…` | One page for each bag |
| `3d/` | The 3D bags (`black.glb` and so on) and Google’s model-viewer 4.4.0, which shows them |
| `app.js` | Product cards, newsletter, Shopify settings |
| `style.css` | All styling |
| `information.html` | About, contact, orders, shipping, returns and other policies |
| `privacy.html`, `404.html` | Privacy page, page-not-found |
| `home.html`, `help.html`, `about.html`, … | Forward old links to the new page |
| `img/` | Product photos |

The product pictures are 3D-style images made from photos of the real bags. To replace one, save a new portrait image (4:5) in `img/` as `black.jpg`, `blue.jpg`, `pink.jpg` or `pearl.jpg` (homepage), and on white as `black-white.jpg` and so on (All Products page). `black-model.jpg` and so on are the model photos shown when the mouse is on a bag.

## Orders

The bag is in Shopify as "Brocade Bag" (`brocade-bag`), in Black, Blue, Pink and Pearl. The site shows $47 AUD, written in the pages and in `SHOPIFY.price` in `app.js`: change both together. Checkout is off while `SHOPIFY.checkout` is `false`; the order buttons then copy a short message and open the Instagram chat.

To turn checkout on: set the price in Shopify, make the product active on the Online Store, remove the store password, then set `SHOPIFY.checkout` to `true`.

The newsletter box saves emails to Shopify. It stays off until `SHOPIFY.newsletter` in `app.js` is `true`; test a sign-up after removing the store password.

Facebook, TikTok and the hotline are ready in the footer of each page, inside comment marks, waiting for the real links and number.

`shopify-theme/` and `shopify-theme.zip` are still the old Paper Land theme.
