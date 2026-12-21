/**
 * @noprettier
 */
import { pool } from "../../config/database.js";

import * as orderRepository from "./order.repository.js";

import { AppError } from "../../utils/AppError.js";


export async function createOrder(userId, data) {
  const client = await pool.connect();

  let rollbackFailed = false;

  try {

    // Start transaction
    await client.query("BEGIN");


    // Create the order
    const order = await orderRepository.create(
      client,
      userId
    );


    // Process products in consistent ID order
    const items = [...data.items].sort(
      (a, b) => a.productId - b.productId
    );


    for (const item of items) {

      // Get product information
      const product =
        await orderRepository.findProductForUpdate(
          client,
          item.productId
        );

      if (!product) {
        throw new AppError(
          `Product ${item.productId} not found`,
          404
        );
      }

      if (!product.is_active) {
        throw new AppError(
          `${product.name} is not available`,
          409
        );
      }


      // Check available stock
      const inventory =
        await orderRepository.findInventoryForUpdate(
          client,
          item.productId
        );

      if (
        !inventory ||
        inventory.quantity < item.quantity
      ) {
        throw new AppError(
          `Insufficient stock for ${product.name}`,
          409
        );
      }


      // Create order item using actual product price
      await orderRepository.createOrderItem(
        client,
        {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.price
        }
      );


      // Reduce available stock
      await orderRepository.deductStock(
        client,
        item.productId,
        item.quantity
      );
    }


    // Calculate total order amount
    const updatedOrder =
      await orderRepository.updateTotal(
        client,
        order.id
      );


    // Save all changes permanently
    await client.query("COMMIT");

    return updatedOrder;

  } catch (error) {

    // Undo all transaction changes
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      rollbackFailed = true;
      console.error("Rollback failed:", rollbackError.message);
    }

    throw error;

  } finally {

    // Return the healthy connection to the pool
    // or discard it if rollback failed
    client.release(rollbackFailed);

  }
}


export async function getOrders(user) {
  return orderRepository.findAll(user);
}


export async function getOrderById(id, user) {
  const order = await orderRepository.findById(id);

  console.log("Order fetched:", order);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  // A customer can only view their own orders
  if (
    user.role !== "admin" &&
    order.user_id !== user.id
  ) {
    throw new AppError("Order not found", 404);
  }

  const items = await orderRepository.findOrderItems(id);

  console.log("Order items fetched:", items);

  return {
    ...order,
    items
  };
}