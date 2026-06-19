const { Client } = require('@elastic/elasticsearch');
const logger = require('../utils/logger');

const INDEX = process.env.ELASTICSEARCH_INDEX || 'meihua_products';

let client = null;

const connectElasticsearch = async () => {
  client = new Client({ node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200' });

  try {
    const exists = await client.indices.exists({ index: INDEX });
    if (!exists) {
      await client.indices.create({
        index: INDEX,
        body: {
          settings: {
            analysis: {
              analyzer: {
                multilingual: { type: 'standard' },
              },
            },
          },
          mappings: {
            properties: {
              title:        { type: 'object', properties: { en:{type:'text'}, bn:{type:'text'}, zh:{type:'text'}, ar:{type:'text'} } },
              description:  { type: 'text' },
              brand:        { type: 'keyword' },
              hsCode:       { type: 'keyword' },
              countryOrigin:{ type: 'keyword' },
              category:     { type: 'object', properties: { path:{type:'keyword'}, l1:{type:'keyword'}, l2:{type:'keyword'} } },
              pricing:      { type: 'object', properties: { basePrice:{type:'float'}, moq:{type:'integer'}, currency:{type:'keyword'} } },
              shipping:     { type: 'object', properties: { incoterms:{type:'keyword'} } },
              status:       { type: 'keyword' },
              supplierTier: { type: 'keyword' },
              stats:        { type: 'object', properties: { orders:{type:'integer'}, views:{type:'integer'} } },
              createdAt:    { type: 'date' },
            },
          },
        },
      });
      logger.info(`Elasticsearch index "${INDEX}" created.`);
    }
    logger.info('Elasticsearch connected.');
  } catch (err) {
    logger.warn('Elasticsearch unavailable — falling back to MongoDB text search:', err.message);
  }

  return client;
};

// ── Index a single product ────────────────────────────────────────────────────
const indexProduct = async (product) => {
  if (!client) return;
  try {
    await client.index({
      index: INDEX,
      id: product._id.toString(),
      document: {
        title: product.title,
        description: product.description?.en,
        brand: product.brand,
        hsCode: product.hsCode,
        countryOrigin: product.countryOrigin,
        category: product.category,
        pricing: product.pricing,
        shipping: product.shipping,
        status: product.status,
        stats: product.stats,
        createdAt: product.createdAt,
      },
    });
  } catch (err) {
    logger.warn('Failed to index product:', err.message);
  }
};

// ── Remove product from index ─────────────────────────────────────────────────
const removeProduct = async (productId) => {
  if (!client) return;
  try {
    await client.delete({ index: INDEX, id: productId.toString() });
  } catch (err) { /* ignore not-found errors */ }
};

// ── Search ─────────────────────────────────────────────────────────────────────
const searchProducts = async (query, filters = {}, { from = 0, size = 24 } = {}) => {
  if (!client) return null; // caller falls back to MongoDB

  const must = [{ term: { status: 'active' } }];
  if (query) {
    must.push({
      multi_match: {
        query,
        fields: ['title.en^3', 'title.bn^2', 'title.zh^2', 'description', 'brand^2'],
        fuzziness: 'AUTO',
      },
    });
  }
  if (filters.category) must.push({ term: { 'category.path': filters.category } });
  if (filters.brand)    must.push({ term: { brand: filters.brand } });
  if (filters.country)  must.push({ term: { countryOrigin: filters.country } });
  if (filters.hsCode)   must.push({ prefix: { hsCode: filters.hsCode } });
  if (filters.minPrice || filters.maxPrice) {
    must.push({
      range: {
        'pricing.basePrice': {
          ...(filters.minPrice && { gte: filters.minPrice }),
          ...(filters.maxPrice && { lte: filters.maxPrice }),
        },
      },
    });
  }

  const result = await client.search({
    index: INDEX,
    from, size,
    query: { bool: { must } },
  });

  return {
    total: result.hits.total.value,
    hits: result.hits.hits.map(h => ({ id: h._id, ...h._source, score: h._score })),
  };
};

module.exports = { connectElasticsearch, indexProduct, removeProduct, searchProducts };
