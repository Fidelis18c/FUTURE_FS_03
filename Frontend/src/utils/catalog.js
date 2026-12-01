import productsData from '../data/products';

export const findStatic = (product) =>
  productsData.find(
    (p) => p.slug === product.slug || p.name?.toLowerCase() === product.name?.toLowerCase()
  );

// Pull the image for a color out of a product's variantData, tolerating
// case differences in the color name ("Lightblue" vs "lightblue").
const variantImage = (target, color) => {
  if (!target?.variantData || !color) return null;
  const key = Object.keys(target.variantData).find((k) => k.toLowerCase() === color.toLowerCase());
  return (key && target.variantData[key]?.image) || null;
};

// The hand-picked images in the static catalog (src/data/*.json) are the
// source of truth for how a product looks; API images are only a fallback for
// products that don't exist there (e.g. newly added via the admin portal).
export const getProductImage = (product, color) => {
  const staticMatch = findStatic(product);
  return (
    variantImage(staticMatch, color) ||
    variantImage(product, color) ||
    staticMatch?.image ||
    product.image ||
    product.image_url ||
    '/HSMOBILESTORElogo.webp'
  );
};

// Products marked `localOnly` are not in the database yet, so add them to
// whatever list the API returned.
export const withLocalProducts = (list, category, term = '') => [
  ...productsData.filter(
    (p) =>
      p.localOnly &&
      p.category === category &&
      p.name.toLowerCase().includes(term.toLowerCase()) &&
      !list.some((item) => item.slug === p.slug)
  ),
  ...list,
];
