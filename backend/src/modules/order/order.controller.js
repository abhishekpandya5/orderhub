/**
 * @noprettier
 */

import * as orderService from "./order.service.js";

export async function createOrder(req, res) {
  const order = await orderService.createOrder(
    req.user.id,
    req.validated.body
  );

  res.location(`/api/v1/orders/${order.id}`);

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order
  });
}


export async function getOrders(req, res) {
  const orders = await orderService.getOrders(req.user);

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders
  });
}


export async function getOrderById(req, res) {
  const order = await orderService.getOrderById(
    req.validated.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    data: order
  });
}