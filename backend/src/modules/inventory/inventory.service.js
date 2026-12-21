import * as inventoryRepository
  from "./inventory.repository.js";

import { AppError } from "../../utils/AppError.js";

export async function getInventory() {
  return inventoryRepository.findAll();
}

export async function getInventoryByProductId(productId) {
  const inventory =
    await inventoryRepository.findByProductId(productId);

  if (!inventory) {
    throw new AppError("Product not found", 404);
  }

  return inventory;
}

export async function updateInventory(productId, quantity) {
  return inventoryRepository.update(productId, quantity);
}