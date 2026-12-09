const productService = require('../services/productService');
const catchAsync = require('../utils/catchAsync');

const list = catchAsync(async (req, res) => {
  const { category, brand, search, page, limit } = req.query;
  const result = await productService.listProducts({
    category,
    brand,
    search,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
  });

  res.json(result);
});

const getById = catchAsync(async (req, res) => {
  const product = await productService.getProductById(parseInt(req.params.id, 10));
  res.json({ product });
});

const listAdmin = catchAsync(async (req, res) => {
  const { category, brand, search, page, limit } = req.query;
  const result = await productService.listAdminProducts({
    category,
    brand,
    search,
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 100,
  });

  res.json(result);
});

const getAdminById = catchAsync(async (req, res) => {
  const product = await productService.getAdminProductById(parseInt(req.params.id, 10));
  res.json({ product });
});


const create = catchAsync(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ product });
});

const update = catchAsync(async (req, res) => {
  const product = await productService.updateProduct(parseInt(req.params.id), req.body);
  res.json({ product });
});

const remove = catchAsync(async (req, res) => {
  const result = await productService.deleteProduct(parseInt(req.params.id));
  res.json(result);
});

const listVariants = catchAsync(async (req, res) => {
  const variants = await productService.getVariantsByProductId(
    parseInt(req.params.id, 10)
  );
  res.json({ variants });
});

const createVariant = catchAsync(async (req, res) => {
  const variant = await productService.createVariant(
    parseInt(req.params.id, 10),
    req.body
  );
  res.status(201).json({ variant });
});

const updateVariant = catchAsync(async (req, res) => {
  const variant = await productService.updateVariant(
    parseInt(req.params.id, 10),
    parseInt(req.params.variantId, 10),
    req.body
  );
  res.json({ variant });
});

const removeVariant = catchAsync(async (req, res) => {
  const result = await productService.deleteVariant(
    parseInt(req.params.id, 10),
    parseInt(req.params.variantId, 10)
  );
  res.json(result);
});

module.exports = {
  list,
  getById,
  listAdmin,
  getAdminById,
  create,
  update,
  remove,
  listVariants,
  createVariant,
  updateVariant,
  removeVariant,
};

