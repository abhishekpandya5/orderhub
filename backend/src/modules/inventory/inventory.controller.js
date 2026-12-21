import * as inventoryService
  from "./inventory.service.js";

export async function getInventory(req, res) {
  const inventory = await inventoryService.getInventory();

  res.status(200).json({
    success: true,
    count: inventory.length,
    data: inventory
  });
}

export async function getInventoryByProductId(req, res) {
  const inventory =
    await inventoryService.getInventoryByProductId(
      req.validated.params.productId
    );

  res.status(200).json({
    success: true,
    data: inventory
  });
}

export async function updateInventory(req, res) {
  const inventory =
    await inventoryService.updateInventory(
      req.validated.params.productId,
      req.validated.body.quantity
    );

  res.status(200).json({
    success: true,
    data: inventory
  });
}