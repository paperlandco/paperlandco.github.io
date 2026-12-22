# Bloom Studio

One-page website for the brocade bag by [@dedi.accessories](https://www.instagram.com/dedi.accessories/).

| File | What it is |
|---|---|
| `index.html` | The whole shop page |
| `app.js` | Product cards, newsletter, Shopify settings |
| `style.css` | All styling |
| `information.html` | About, contact, orders, shipping, returns and other policies |
| `privacy.html`, `404.html` | Privacy page, page-not-found |
| `home.html`, `shop.html`, `about.html`, … | Forward old links to the new page |
| `img/` | Product photos |

The product pictures are 3D-style images made from photos of the real bags. To replace one, save a new portrait image (4:5) in `img/` as `black.jpg`, `blue.jpg`, `pink.jpg` or `pearl.jpg`.

## Colours

Ivory `#F2EEE6` and Ink Black `#22221F` are the main colours. Dusty Rose `#C9A1AA`, Powder Blue `#A4B8CC` and Olive `#737654` sit behind the pink, blue and pearl bags. They are set at the top of `style.css`.

## Orders

The bag is in Shopify as "Brocade Bag" (`brocade-bag`), in Black, Blue, Pink and Pearl. Checkout is off while `SHOPIFY.price` in `app.js` is `null`; the bags then open the Instagram chat.

To turn checkout on: set the price in Shopify, make the product active on the Online Store, remove the store password, then put the same price in `SHOPIFY.price`.

The newsletter box saves emails to Shopify. It stays off until `SHOPIFY.newsletter` in `app.js` is `true`; test a sign-up after removing the store password.

Facebook, TikTok and the hotline are ready in the footer of each page, inside comment marks, waiting for the real links and number.

`shopify-theme/` and `shopify-theme.zip` are still the old Paper Land theme.
