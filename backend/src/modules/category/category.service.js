import * as categoryRepository from "./category.repository.js";

import { AppError } from "../../utils/AppError.js";

export async function createCategory(data) {
  return categoryRepository.create(data);
}

export async function getCategories() {
  return categoryRepository.findAll();
}

export async function getCategoryById(id) {
  const category = await categoryRepository.findById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
}

export async function updateCategory(id, data) {
  const category = await categoryRepository.update(id, data);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
}

export async function deleteCategory(id) {
  const category = await categoryRepository.remove(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }
}
