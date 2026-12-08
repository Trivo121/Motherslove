/* =========================================================================
   SALE PRESET — single switch for the storewide sale styling.

   Flip `active` to false (or let `endsAt` pass) and every piece of sale
   styling goes away together: the strip above the navbar, the homepage
   banner, the "Sale" filter in the shop and the discount badges on cards.

   This is presentation only. It never changes a price: what a customer pays
   is still each product's own sale_price, set in the admin product form and
   re-checked by the server at checkout. The preset only decides whether the
   store *announces* a sale, and what it calls it.

   To run a different sale later (Summer, Festive, …), edit the copy below.
   ========================================================================= */

export const SALE = {
    active: true,

    /* Shown as the banner eyebrow and the strip label. */
    name: 'Winter Sale',

    /* "UP TO" is deliberate: only products with a sale_price are reduced,
       and by whatever the admin set — not a flat 50%. */
    discountValue: '50%',
    headline: 'Up to 50% off',
    subline: 'Winter essentials, marked down on selected styles.',
    cta: 'Shop the Sale',

    /* Optional window. ISO strings, e.g. '2026-12-01T00:00:00+05:30'.
       null = no limit on that side. */
    startsAt: null,
    endsAt: null,
};

/* Key the shop uses for its "Sale" filter pill. Kept out of
   categories.js so a sale never looks like a product category. */
export const SALE_FILTER_KEY = 'sale';

export function isSaleLive(now = new Date()) {
    if (!SALE.active) return false;
    if (SALE.startsAt && now < new Date(SALE.startsAt)) return false;
    if (SALE.endsAt && now > new Date(SALE.endsAt)) return false;
    return true;
}

/* A product counts as on sale only when it has a real reduced price. */
export function isOnSale(product) {
    return Boolean(product?.on_sale && product?.sale_price && product.sale_price < product.price);
}

/* Whole-number percent off, taken from the product's actual prices
   ("-35%"), or null when there is nothing worth announcing. */
export function discountPercent(product) {
    if (!isOnSale(product)) return null;
    const pct = Math.round((1 - product.sale_price / product.price) * 100);
    return pct >= 1 ? pct : null;
}

/* "31 Dec" — only used when the sale has an end date. */
export function saleEndLabel() {
    if (!SALE.endsAt) return null;
    return new Date(SALE.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
