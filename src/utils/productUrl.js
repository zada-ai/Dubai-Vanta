// Product page path (task D5): readable slug when the product has one, the ID otherwise.
// Old /product/<id> links keep working: the server 301-redirects them to the slug.
export const productPath = (product) => `/product/${encodeURIComponent(product?.slug || product?.id || '')}`;

// Category page path (task D6)
export const categoryPath = (categoryId) => `/category/${encodeURIComponent(categoryId)}`;
