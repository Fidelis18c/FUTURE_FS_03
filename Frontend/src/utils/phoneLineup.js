// Phone models the storefront currently shows: iPhone 17 & 18 series and
// Samsung Galaxy S25 & S26 series. Everything else stays in the catalog/database
// and is only hidden — edit this pattern to bring models back.
const CURRENT_PHONES = /iphone\s*((17|18)(?!\d)|duo)|\bs(25|26)(?!\d)/i;

export const onlyCurrentPhones = (products) =>
  products.filter((p) => CURRENT_PHONES.test(p.name || ''));
