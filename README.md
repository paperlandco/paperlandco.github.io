# Dedi accessories

One-page website for the brocade bag by [@dedi.accessories](https://www.instagram.com/dedi.accessories/).

| File | What it is |
|---|---|
| `index.html` | The whole shop page |
| `app.js` | Product cards, order message |
| `style.css` | All styling |
| `privacy.html`, `404.html` | Privacy page, page-not-found |
| `home.html`, `shop.html`, `about.html`, … | Forward old links to the new page |
| `img/` | Product photos |

The product pictures are 3D-style images made from photos of the real bags. To replace one, save a new portrait image (4:5) in `img/` as `black.jpg`, `blue.jpg`, `pink.jpg` or `pearl.jpg`.

## Orders

The bag is in Shopify as "Brocade Bag" (`brocade-bag`), in Black, Blue, Pink and Pearl. Checkout is off while `SHOPIFY.price` in `app.js` is `null`; the form then copies a message and opens the Instagram chat.

To turn checkout on: set the price in Shopify, make the product active on the Online Store, remove the store password, then put the same price in `SHOPIFY.price`.

`shopify-theme/` and `shopify-theme.zip` are still the old Paper Land theme.
