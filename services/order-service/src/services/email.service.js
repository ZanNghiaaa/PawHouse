// TODO: Implement email service

const nodemailer = require('nodemailer');
const config = require('../config');

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: false,
  auth: {
    user: config.email.user,
    pass: config.email.pass
  }
});

exports.sendOrderConfirmation = async (order, userEmail) => {
  // TODO: Send order confirmation email
};

exports.sendOrderStatusUpdate = async (order, userEmail) => {
  // TODO: Send order status update email
};
