const Order = require('../models/Order');
const Payment = require('../models/Payment');
const axios = require('axios');
const emailService = require('./email.service');
const mongoose = require('mongoose');

/**
 * Look up a user's email from the shared DB by userId.
 * Used as fallback when addressSnapshot.email is not stored (legacy orders).
 */
async function getUserEmail(userId) {
  try {
    const user = await mongoose.connection.db
      .collection('users')
      .findOne(
        { _id: new mongoose.Types.ObjectId(userId.toString()) },
        { projection: { email: 1 } }
      );
    return user?.email || null;
  } catch {
    return null;
  }
}

/**
 * Generate a unique order code: ORD + base36 timestamp + 4 random chars
 */
exports.generateOrderCode = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD${timestamp}${random}`;
};

/**
 * Create a new order from checkout data.
 * @param {string} userId
 * @param {{ items, addressInfo, paymentMethod, note, shippingFee, discountAmount }} orderData
 */
exports.createOrder = async (userId, { items, addressInfo, paymentMethod, note, shippingFee, discountAmount }) => {
  // Map incoming items into orderItem schema format
  const orderItems = items.map(item => {
    const unitPrice = Number(item.unitPrice || item.price || 0);
    const quantity = Number(item.quantity) || 1;
    return {
      variationId: item.variationId || item.variation_id || item.product_id,
      productId: item.productId || null,
      sku: item.sku || '',
      productName: item.productName || item.name || 'Sản phẩm',
      variationName: item.variationName || item.name || '',
      image: item.image || '',
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity
    };
  });

  // Financial calculations
  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const finalShippingFee = shippingFee != null ? Number(shippingFee) : 30000;
  const finalDiscount = discountAmount != null ? Number(discountAmount) : 0;
  const total = subtotal + finalShippingFee - finalDiscount;

  // Build address snapshot
  const addressSnapshot = {
    fullName: addressInfo.fullName || addressInfo.name || '',
    phone: addressInfo.phone || '',
    email: addressInfo.email || '',
    city: addressInfo.city || addressInfo.province || '',
    district: addressInfo.district || '',
    ward: addressInfo.ward || '',
    addressLine: addressInfo.addressLine || addressInfo.address || ''
  };

  const orderCode = exports.generateOrderCode();

  // Persist the order
  const order = new Order({
    userId,
    orderCode,
    status: 'pending',
    addressSnapshot,
    shippingFee: finalShippingFee,
    discountAmount: finalDiscount,
    subtotal,
    total,
    note: note || '',
    items: orderItems,
    statusHistory: [{ from: null, to: 'pending', changedBy: userId, note: 'Đơn hàng được tạo' }]
  });

  await order.save();

  // Deduct stock in product service after order is saved
  try {
    const productServiceUrl = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';
    const deductItems = orderItems
      .filter(item => item.productId)
      .map(item => ({ productId: item.productId.toString(), quantity: item.quantity }));
    if (deductItems.length > 0) {
      await axios.post(`${productServiceUrl}/api/internal/deduct-stock`, { items: deductItems });
    }
  } catch (stockErr) {
    console.warn('[Order] Could not deduct stock (non-fatal):', stockErr.message);
  }

  // Always create a COD payment record
  const payment = new Payment({
    orderId: order._id,
    method: 'cash',
    status: 'pending',
    amount: total
  });

  await payment.save();

  // Send confirmation email (non-blocking)
  const toEmail = addressSnapshot.email || await getUserEmail(userId).catch(() => null);
  if (toEmail) {
    emailService.sendOrderConfirmation(order.toObject(), toEmail).catch(err =>
      console.warn('[Order] Email confirmation failed (non-fatal):', err.message)
    );
  }

  return { order, payment };
};

/**
 * Get orders for a specific user with optional filters (includes payment info).
 * @param {string} userId
 * @param {{ status?, page?, limit? }} filters
 */
exports.getMyOrders = async (userId, filters = {}) => {
  const { status, page = 1, limit = 10, search } = filters;
  const query = { userId };
  if (status && status !== 'all') query.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { orderCode: regex },
      { 'addressSnapshot.fullName': regex },
      { 'items.productName': regex }
    ];
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(query)
  ]);

  // Attach payment info to each order
  const payments = await Payment.find({ orderId: { $in: orders.map(o => o._id) } });
  const paymentMap = {};
  payments.forEach(p => { paymentMap[p.orderId.toString()] = p; });
  const ordersWithPayment = orders.map(o => ({
    ...o.toObject(),
    payment: paymentMap[o._id.toString()] || null
  }));

  const totalPages = Math.ceil(total / Number(limit));
  return { orders: ordersWithPayment, total, page: Number(page), limit: Number(limit), totalPages };
};

/**
 * Get all orders (admin) with optional filters and pagination (includes payment info).
 */
exports.getAllOrders = async (filters = {}, pagination = {}) => {
  const { status, userId, search } = filters;
  const { page = 1, limit = 20 } = pagination;
  const query = {};
  if (status && status !== 'all') query.status = status;
  if (userId) query.userId = userId;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { orderCode: regex },
      { 'addressSnapshot.fullName': regex },
      { 'addressSnapshot.phone': regex }
    ];
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(query)
  ]);

  // Attach payment info to each order
  const payments = await Payment.find({ orderId: { $in: orders.map(o => o._id) } });
  const paymentMap = {};
  payments.forEach(p => { paymentMap[p.orderId.toString()] = p; });
  const ordersWithPayment = orders.map(o => ({
    ...o.toObject(),
    payment: paymentMap[o._id.toString()] || null
  }));

  const totalPages = Math.ceil(total / Number(limit));
  return { orders: ordersWithPayment, total, page: Number(page), limit: Number(limit), totalPages };
};

/**
 * Get a single order by ID (includes payment info, no cross-service populate).
 */
exports.getOrderById = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) return null;
  const payment = await Payment.findOne({ orderId: order._id });
  return { ...order.toObject(), payment: payment || null };
};

/**
 * Luồng chuyển trạng thái hợp lệ.
 */
const VALID_TRANSITIONS = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['packing', 'cancelled'],
  packing:   ['shipping', 'cancelled'],
  shipping:  ['completed'],
  completed: ['refunded'],
  cancelled: [],
  refunded:  []
};

/**
 * Update the status of an order (admin/staff).
 * Tự động mark payment = paid khi đơn hoàn thành.
 */
exports.updateOrderStatus = async (orderId, status, updatedBy) => {
  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Không tìm thấy đơn hàng'), { status: 404 });

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    throw Object.assign(
      new Error(`Không thể chuyển từ "${order.status}" sang "${status}"`),
      { status: 400 }
    );
  }

  order.statusHistory.push({ from: order.status, to: status, changedBy: updatedBy });
  order.status = status;
  await order.save();

  // Khi giao hàng thành công → tự động xác nhận đã thu tiền COD
  if (status === 'completed') {
    await Payment.updateMany(
      { orderId: order._id, status: 'pending' },
      { status: 'paid', paidAt: new Date() }
    );
  }

  const payment = await Payment.findOne({ orderId: order._id });

  // Send status update email (non-blocking)
  // Use addressSnapshot.email first; fall back to user account email for legacy orders
  const toEmail = order.addressSnapshot?.email || await getUserEmail(order.userId).catch(() => null);
  if (toEmail) {
    emailService.sendOrderStatusUpdate(order.toObject(), toEmail).catch(err =>
      console.warn('[Order] Email status update failed (non-fatal):', err.message)
    );
  }

  return { ...order.toObject(), payment: payment || null };
};

/**
 * Cancel an order (customer or admin).
 */
exports.cancelOrder = async (orderId, userId) => {
  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Không tìm thấy đơn hàng'), { status: 404 });

  const cancellableStatuses = ['pending', 'confirmed'];
  if (!cancellableStatuses.includes(order.status)) {
    throw Object.assign(new Error('Không thể huỷ đơn hàng ở trạng thái này'), { status: 400 });
  }

  order.statusHistory.push({ from: order.status, to: 'cancelled', changedBy: userId, note: 'Khách huỷ đơn' });
  order.status = 'cancelled';
  await order.save();

  // Mark payment as failed if pending
  await Payment.updateMany({ orderId: order._id, status: 'pending' }, { status: 'failed' });

  // Send cancellation email (non-blocking)
  const toEmail = order.addressSnapshot?.email || await getUserEmail(order.userId).catch(() => null);
  if (toEmail) {
    emailService.sendOrderStatusUpdate(order.toObject(), toEmail).catch(err =>
      console.warn('[Order] Cancel email failed (non-fatal):', err.message)
    );
  }

  return order;
};
