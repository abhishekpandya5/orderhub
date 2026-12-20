import * as productService from "./product.service.js";

export async function createProduct(req, res) {
  const product = await productService.createProduct(req.validated.body);

  res.location(`/api/v1/products/${product.id}`);

  res.status(201).json({
    success: true,
    data: product
  });
}

export async function getProducts(req, res) {
  const result = await productService.getProducts(req.validated.query);

  res.status(200).json({
    success: true,
    count: result.data.length,
    pagination: result.pagination,
    data: result.data
  });
}

export async function getProductById(req, res) {
  const product = await productService.getProductById(req.validated.params.id);

  res.status(200).json({
    success: true,
    data: product
  });
}

export async function updateProduct(req, res) {
  const product = await productService.updateProduct(
    req.validated.params.id,
    req.validated.body
  );

  res.status(200).json({
    success: true,
    data: product
  });
}

export async function deleteProduct(req, res) {
  await productService.deleteProduct(req.validated.params.id);

  res.status(204).end();
}
