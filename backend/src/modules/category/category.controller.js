import * as categoryService from "./category.service.js";

export async function createCategory(req, res) {
  const category = await categoryService.createCategory(req.validated.body);

  return res.location(`/api/v1/categories/${category.id}`).status(201).json({
    success: true,
    data: category
  });
}

export async function getCategories(req, res) {
  const categories = await categoryService.getCategories();

  return res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
}

export async function getCategoryById(req, res) {
  const category = await categoryService.getCategoryById(
    req.validated.params.id
  );

  return res.status(200).json({
    success: true,
    data: category
  });
}

export async function updateCategory(req, res) {
  const category = await categoryService.updateCategory(
    req.validated.params.id,
    req.validated.body
  );

  return res.status(200).json({
    success: true,
    data: category
  });
}

export async function deleteCategory(req, res) {
  await categoryService.deleteCategory(req.validated.params.id);

  return res.status(204).end();
}
