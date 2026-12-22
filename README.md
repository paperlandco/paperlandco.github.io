# Dedi accessories

One-page website for the Gấm flower bag by [@dedi.accessories](https://www.instagram.com/dedi.accessories/).

| File | What it is |
|---|---|
| `index.html` | The whole shop page |
| `app.js` | Photo slider, product cards, order message |
| `style.css` | All styling |
| `privacy.html`, `404.html` | Privacy page, page-not-found |
| `home.html`, `shop.html`, `about.html`, … | Forward old links to the new page |
| `img/` | Product photos |

To replace a photo, save the new square image in `img/` under the same file name.

## Orders

The bag is in Shopify as "Gấm Flower Bag" (`gam-flower-bag`), in Pink and Champagne. Checkout is off while `SHOPIFY.price` in `app.js` is `null`; the form then copies a message and opens the Instagram chat.

To turn checkout on: set the price in Shopify, make the product active on the Online Store, remove the store password, then put the same price in `SHOPIFY.price`.

`shopify-theme/` and `shopify-theme.zip` are still the old Paper Land theme.
