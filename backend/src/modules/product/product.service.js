import * as productRepository from "./product.repository.js";

import { AppError } from "../../utils/AppError.js";

export async function createProduct(data) {
  return productRepository.create(data);
}

export async function getProducts(filters) {
  return productRepository.findAll(filters);
}

export async function getProductById(id) {
  const product = await productRepository.findById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
}

export async function updateProduct(id, data) {
  const product = await productRepository.update(id, data);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
}

export async function deleteProduct(id) {
  const product = await productRepository.remove(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }
}
