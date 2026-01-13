// Vo Lam Thuy Vi
const orderService = require("../services/order.services");
const nodemailer = require("nodemailer");
// Simple PDF generator using built-in approach
const generatePDF = async (order) => {
  try {
    // Try to use pdfkit if available
    let PDFDocument;
    try {
      PDFDocument = require('pdfkit');
    } catch (e) {
      // If pdfkit is not installed, create a simple text-based PDF
      const pdfContent = createSimplePDF(order);
      return Buffer.from(pdfContent);
    }

    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {});
    
    // Header
    doc.fontSize(20).text('HÓA ĐƠN BÁN HÀNG', { align: 'center' });
    doc.moveDown();
    
    // Order info
    doc.fontSize(12);
    doc.text(`Mã đơn hàng: ${order.orderCode || order._id}`, { continued: false });
    doc.text(`Ngày đặt: ${new Date(order.createdAt || order.created_at).toLocaleString('vi-VN')}`);
    doc.text(`Trạng thái: ${order.status}`);
    doc.moveDown();
    
    // Customer info
    if (order.addressSnapshot) {
      doc.text('Thông tin khách hàng:', { underline: true });
      doc.text(`Tên: ${order.addressSnapshot.fullName || ''}`);
      doc.text(`SĐT: ${order.addressSnapshot.phone || ''}`);
      doc.text(`Địa chỉ: ${order.addressSnapshot.addressLine || ''}, ${order.addressSnapshot.ward || ''}, ${order.addressSnapshot.district || ''}, ${order.addressSnapshot.city || ''}`);
      doc.moveDown();
    }
    
    // Items
    doc.text('Chi tiết sản phẩm:', { underline: true });
    doc.moveDown(0.5);
    
    if (order.items && order.items.length > 0) {
      // Table header
      doc.fontSize(10);
      let y = doc.y;
      doc.text('Sản phẩm', 50, y);
      doc.text('SL', 300, y);
      doc.text('Đơn giá', 350, y, { width: 100, align: 'right' });
      doc.text('Thành tiền', 450, y, { width: 100, align: 'right' });
      doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke();
      doc.moveDown();
      
      // Items
      order.items.forEach((item) => {
        const productName = item.productName || item.variationId?.name || 'Sản phẩm';
        const quantity = item.quantity || 1;
        const unitPrice = item.unitPrice || item.price || 0;
        const lineTotal = item.lineTotal || (unitPrice * quantity);
        
        doc.text(productName, 50);
        doc.text(quantity.toString(), 300);
        doc.text(unitPrice.toLocaleString('vi-VN') + 'đ', 350, doc.y - 12, { width: 100, align: 'right' });
        doc.text(lineTotal.toLocaleString('vi-VN') + 'đ', 450, doc.y - 12, { width: 100, align: 'right' });
        doc.moveDown(0.5);
      });
    }
    
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();
    
    // Totals
    doc.fontSize(12);
    doc.text(`Tạm tính: ${(order.subtotal || 0).toLocaleString('vi-VN')}đ`, 400, doc.y, { align: 'right' });
    if (order.discountAmount && order.discountAmount > 0) {
      doc.text(`Giảm giá: -${(order.discountAmount || 0).toLocaleString('vi-VN')}đ`, 400, doc.y, { align: 'right' });
    }
    doc.text(`Phí vận chuyển: ${(order.shippingFee || 0).toLocaleString('vi-VN')}đ`, 400, doc.y, { align: 'right' });
    doc.moveDown(0.5);
    doc.fontSize(14).font('Helvetica-Bold');
    doc.text(`Tổng cộng: ${(order.total || order.final_price || 0).toLocaleString('vi-VN')}đ`, 400, doc.y, { align: 'right' });
    
    doc.end();
    
    return new Promise((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });
      doc.on('error', reject);
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    // Fallback to simple text PDF
    const pdfContent = createSimplePDF(order);
    return Buffer.from(pdfContent);
  }
};

function createSimplePDF(order) {
  let content = `HOA DON BAN HANG\n\n`;
  content += `Ma don hang: ${order.orderCode || order._id}\n`;
  content += `Ngay dat: ${new Date(order.createdAt || order.created_at).toLocaleString('vi-VN')}\n`;
  content += `Trang thai: ${order.status}\n\n`;
  
  if (order.addressSnapshot) {
    content += `Thong tin khach hang:\n`;
    content += `Ten: ${order.addressSnapshot.fullName || ''}\n`;
    content += `SDT: ${order.addressSnapshot.phone || ''}\n`;
    content += `Dia chi: ${order.addressSnapshot.addressLine || ''}\n\n`;
  }
  
  content += `Chi tiet san pham:\n`;
  if (order.items && order.items.length > 0) {
    order.items.forEach((item, index) => {
      const productName = item.productName || 'San pham';
      const quantity = item.quantity || 1;
      const unitPrice = item.unitPrice || item.price || 0;
      const lineTotal = item.lineTotal || (unitPrice * quantity);
      content += `${index + 1}. ${productName} - SL: ${quantity} - Gia: ${unitPrice.toLocaleString('vi-VN')}đ - Thanh tien: ${lineTotal.toLocaleString('vi-VN')}đ\n`;
    });
  }
  
  content += `\nTam tinh: ${(order.subtotal || 0).toLocaleString('vi-VN')}đ\n`;
  if (order.discountAmount && order.discountAmount > 0) {
    content += `Giam gia: -${(order.discountAmount || 0).toLocaleString('vi-VN')}đ\n`;
  }
  content += `Phi van chuyen: ${(order.shippingFee || 0).toLocaleString('vi-VN')}đ\n`;
  content += `Tong cong: ${(order.total || order.final_price || 0).toLocaleString('vi-VN')}đ\n`;
  
  // Convert to PDF-like format (simple text for now)
  return `%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\nxref\n0 1\ntrailer\n<<\n/Root 1 0 R\n>>\n%%EOF\n${content}`;
}

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      selectedItemIds = [],
      promotionCode,
      shippingFee,
      addressInfo,
    } = req.body;
    const order = await orderService.createOrder(
      userId,
      selectedItemIds,
      promotionCode,
      shippingFee,
      addressInfo,
      req
    );
    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });

    // Send confirmation email asynchronously (do not block response)
    // Get user email from populated userId or from addressInfo
    const userEmail = order.userId?.email || addressInfo?.email || req.user?.email;
    if (order && userEmail) {
      // Add email to order object for email function
      const orderWithEmail = {
        ...order.toObject(),
        shipping_address: {
          ...order.addressSnapshot,
          email: userEmail,
          name: order.addressSnapshot?.fullName || addressInfo?.name || '',
          address: order.addressSnapshot?.addressLine || addressInfo?.address || '',
          ward: order.addressSnapshot?.ward || addressInfo?.ward || '',
          district: order.addressSnapshot?.district || addressInfo?.district || '',
          province: order.addressSnapshot?.city || addressInfo?.city || addressInfo?.province || '',
          phone: order.addressSnapshot?.phone || addressInfo?.phone || ''
        },
        items: order.items.map(item => ({
          product_name: item.productName || item.variationId?.name || 'Sản phẩm',
          quantity: item.quantity,
          price: item.unitPrice || item.price || 0,
          subtotal: item.lineTotal || (item.unitPrice * item.quantity) || 0
        })),
        final_price: order.total || order.final_price || 0
      };
      
      exports
        .sendOrderConfirmationEmail(orderWithEmail)
        .then(() =>
          console.log(
            "Order confirmation email sent to",
            userEmail
          )
        )
        .catch((emailErr) =>
          console.error(
            "Failed to send order confirmation email:",
            emailErr && emailErr.message ? emailErr.message : emailErr
          )
        );
    }
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await orderService.getAllOrders(
      parseInt(page),
      parseInt(limit)
    );
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, status = "all" } = req.query;

    const result = await orderService.getOrdersByUser(
      userId,
      parseInt(page),
      parseInt(limit),
      status
    );

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// exports.getOrderDetail = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { id } = req.params;
//     const order = await orderService.getOrderDetail(userId, id);
//     res.json({ success: true, data: order });
//   } catch (err) {
//     res.status(404).json({ success: false, message: err.message });
//   }
// };

// exports.cancelOrder = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { id } = req.params;
//     const order = await orderService.cancelOrder(userId, id);
//     res.json({ success: true, message: "Order cancelled", data: order });
//   } catch (err) {
//     res.status(400).json({ success: false, message: err.message });
//   }
// };

exports.getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const changedBy = req.user._id; // Admin who changed the status
    const updatedOrder = await orderService.updateOrderStatus(id, status, changedBy);
    res.json({
      success: true,
      message: "Order status updated",
      data: updatedOrder,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const cancelledOrder = await orderService.cancelOrder(userId, id);
    res.json({
      success: true,
      message: "Order cancelled",
      data: cancelledOrder,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.filterOrders = async (req, res) => {
  try {
    const { status, startDate, endDate, userId } = req.query;
    const result = await orderService.filterOrders({
      status,
      startDate,
      endDate,
      userId,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.searchOrders = async (req, res) => {
  try {
    const { search = "", status = "", page = 1, limit = 8 } = req.query;

    const result = await orderService.searchOrdersAdmin({
      search,
      status,
      page: parseInt(page),
      limit: parseInt(limit),
    });

    return res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.sendOrderConfirmationEmail = async (order) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: (process.env.EMAIL_PASS || "").trim(),
    },
  });

  // Build HTML receipt
  const itemsHtml = (order.items || [])
    .map(
      (it) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #ddd">${
          it.product_name
        }</td>
        <td style="padding:6px 8px;border:1px solid #ddd;text-align:center">${
          it.quantity
        }</td>
        <td style="padding:6px 8px;border:1px solid #ddd;text-align:right">${(
          it.price || 0
        ).toLocaleString("vi-VN")}đ</td>
        <td style="padding:6px 8px;border:1px solid #ddd;text-align:right">${(
          it.subtotal ||
          it.price * it.quantity ||
          0
        ).toLocaleString("vi-VN")}đ</td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#333">
      <h2>Thank you for your order!</h2>
      <p>Order ID: <strong>${order._id}</strong></p>
      <p>Customer: ${order.shipping_address?.name || ""} &lt;${
    order.shipping_address?.email || ""
  }&gt;</p>
      <table style="width:100%;border-collapse:collapse;margin-top:12px">
        <thead>
          <tr>
            <th style="padding:8px;border:1px solid #ddd;text-align:left">Product</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:center">Qty</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:right">Price</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
      <p style="text-align:right;margin-top:12px;font-weight:bold">Total: ${(
        order.final_price || 0
      ).toLocaleString("vi-VN")}đ</p>
      <h4>Shipping Address</h4>
      <p>
        ${order.shipping_address?.name || ""}<br/>
        ${order.shipping_address?.address || ""}, ${
    order.shipping_address?.ward || ""
  }, ${order.shipping_address?.district || ""}, ${
    order.shipping_address?.province || ""
  }<br/>
        Phone: ${order.shipping_address?.phone || ""}
      </p>
      <p>If you have any questions, reply to this email.</p>
    </div>
  `;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: order.shipping_address.email,
    subject: `Order Confirmation - ${order._id}`,
    text: `Thank you for your order! Your order ID is ${order._id}.`,
    html,
    attachments: [],
  };

  // Attach a PDF receipt if possible (generatePDF returns a Buffer)
  try {
    if (typeof generatePDF === "function") {
      const pdfBuffer = await generatePDF(order);
      if (pdfBuffer) {
        mailOptions.attachments.push({
          filename: `order_${order._id}.pdf`,
          content: pdfBuffer,
        });
      }
    }
  } catch (pdfErr) {
    console.error(
      "Failed to generate PDF attachment:",
      pdfErr && pdfErr.message ? pdfErr.message : pdfErr
    );
  }

  return transporter.sendMail(mailOptions);
};

exports.exportOrderBill = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    const pdfBuffer = await generatePDF(order);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=order_${id}.pdf`
    );
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to export bill" });
  }
};
exports.returnUrl = async (req, res) => {
  try {
    const result = await orderService.verifyReturnAndUpdate(req.query);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.json({
      success: true,
      message: "Checksum valid",
      data: result.data,
    });
  } catch (err) {
    console.error("VNPAY Return Error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      code: "99",
    });
  }
};
