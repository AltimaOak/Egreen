// Catalog Service — reads the customer-facing product catalog from the backend
// API and maps each Product to the shape the customer Products page expects.
import { api } from '../utils/api';

// `stock` is a numeric unit count from the backend (0 = Out of stock,
// < 5 = Low Stock, otherwise In Stock). The catalog page renders it as such.

/**
 * Parse raw specs string or array into structured key-value specification objects.
 */
function parseSpecs(specsRaw, condition) {
  const list = [];
  if (condition) {
    list.push({ key: 'Condition', value: condition });
  }

  if (typeof specsRaw === 'string' && specsRaw.trim()) {
    const parts = specsRaw.split(/[,;\n]+/);
    for (const part of parts) {
      if (!part.includes(':')) continue;
      const idx = part.indexOf(':');
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (key && value && !list.some(s => s.key.toLowerCase() === key.toLowerCase())) {
        list.push({ key, value });
      }
    }
  } else if (Array.isArray(specsRaw)) {
    for (const item of specsRaw) {
      if (item && item.key && item.value && !list.some(s => s.key.toLowerCase() === item.key.toLowerCase())) {
        list.push(item);
      }
    }
  }
  return list;
}

/**
 * Map a backend Product row into the flat shape the Products page consumes.
 * @param {object} p - Product from GET /api/products
 */
function toCatalogProduct(p) {
  const inStock = typeof p.inStock === 'boolean'
    ? p.inStock
    : (p.stock == null ? true : (Number(p.stock) > 0 || p.stock === 'In Stock' || p.stock === 'Low Stock'));
  const stock = inStock ? 10 : 0;

  const specsList = parseSpecs(p.specs, p.condition || 'Refurbished');
  const warrantySpec = specsList.find((s) => s.key && s.key.toLowerCase() === 'warranty');

  // Safely parse features — may be a plain object, a JSON string, an array, or null
  let featuresObj = {};
  let featuresArray = [];
  const rawFeatures = p.features;
  if (rawFeatures) {
    let parsed = rawFeatures;
    if (typeof rawFeatures === 'string') {
      try { parsed = JSON.parse(rawFeatures); } catch (_) { parsed = null; }
    }
    if (Array.isArray(parsed)) {
      featuresArray = parsed.filter((f) => typeof f === 'string');
    } else if (parsed && typeof parsed === 'object') {
      featuresObj = parsed;
      featuresArray = Array.isArray(parsed.features) ? parsed.features : [];
    }
  }

  const warranty = featuresObj.warranty || (warrantySpec ? warrantySpec.value : '3 Years');
  const pricingTiers = Array.isArray(featuresObj.pricingTiers) ? featuresObj.pricingTiers : [];
  const variantGroups = Array.isArray(featuresObj.__variantGroups) ? featuresObj.__variantGroups : [];

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku || null,
    description: p.description || '',
    category: p.category?.slug || '',
    categoryName: p.category?.name || '',
    brand: p.brand?.name || (p.brandId === 1 ? 'Dell' : p.brandId === 2 ? 'HP' : p.brandId === 3 ? 'Lenovo' : 'Enterprise Hardware'),
    brandId: p.brandId,
    image: p.image || '',
    gallery: Array.isArray(p.gallery) ? p.gallery : (typeof p.gallery === 'string' ? (()=>{ try { return JSON.parse(p.gallery); } catch(e){ return []; } })() : []),
    features: featuresArray.length > 0
      ? featuresArray
      : (Array.isArray(featuresObj.bulletFeatures)
          ? featuresObj.bulletFeatures
          : (Array.isArray(featuresObj.features) ? featuresObj.features : [])),
    warranty: warranty,
    pricingTiers: pricingTiers,
    status: p.isActive ? 'Active' : 'Inactive',
    inStock,
    stock,
    condition: p.condition || 'Refurbished',
    rawSpecs: p.specs || '',
    specifications: specsList,
    price: p.price != null && !isNaN(Number(p.price)) ? Number(p.price) : null,
    offerPrice: p.offerPrice != null && !isNaN(Number(p.offerPrice)) ? Number(p.offerPrice) : null,
    rating: p.rating ? Number(p.rating) : 4.5,
    variantGroups,
    variants: Array.isArray(p.variants) ? p.variants : [],
  };
}

/**
 * Fetch all active, customer-facing products from the backend.
 * Uses pagination with limit=50 to fetch all available products.
 * @returns {Promise<Array<object>>} mapped catalog products
 */
export async function fetchCatalogProducts() {
  const limit = 50;
  let page = 1;
  const allProducts = [];
  let totalPages = 1;

  do {
    const data = await api.get(`/api/products?page=${page}&limit=${limit}`);
    const products = data?.products || [];
    allProducts.push(...products);
    totalPages = data?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return allProducts.map(toCatalogProduct);
}


