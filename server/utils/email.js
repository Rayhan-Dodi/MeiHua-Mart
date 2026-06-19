const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
const logger = require('./logger');

const FROM = { email: process.env.FROM_EMAIL || 'noreply@meihuamart.com', name: 'MeiHua Mart 美华' };
const CLIENT = process.env.CLIENT_URL || 'https://meihuamart.com';

// ── Verification email ────────────────────────────────────────────────────────
exports.sendVerificationEmail = async (to, token, lang = 'en') => {
  const link = `${CLIENT}/verify-email/${token}`;
  const subjects = { en: 'Verify your MeiHua Mart account', bn: 'আপনার MeiHua Mart অ্যাকাউন্ট যাচাই করুন', zh: '验证您的美华账户' };
  await sgMail.send({
    to, from: FROM,
    subject: subjects[lang] || subjects.en,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#D42B2B;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0">MeiHua Mart 美华</h1>
        </div>
        <div style="padding:30px;background:#f9f9f9">
          <h2>Verify Your Email</h2>
          <p>Thank you for registering on MeiHua Mart — the Global B2B Marketplace.</p>
          <p>Click the button below to verify your email address:</p>
          <a href="${link}" style="background:#D42B2B;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0">Verify Email</a>
          <p style="color:#666;font-size:13px">This link expires in 24 hours. If you didn't register, ignore this email.</p>
        </div>
        <div style="background:#1A1A2E;padding:16px;text-align:center;color:#888;font-size:12px">
          © ${new Date().getFullYear()} MeiHua Mart — Global B2B Import-Export Marketplace
        </div>
      </div>`,
  });
  logger.info(`Verification email sent to ${to}`);
};

// ── Password reset email ──────────────────────────────────────────────────────
exports.sendPasswordResetEmail = async (to, token) => {
  const link = `${CLIENT}/reset-password/${token}`;
  await sgMail.send({
    to, from: FROM,
    subject: 'Reset your MeiHua Mart password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#D42B2B;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0">MeiHua Mart 美华</h1>
        </div>
        <div style="padding:30px;background:#f9f9f9">
          <h2>Reset Your Password</h2>
          <p>Click the button below to reset your password. This link expires in 1 hour.</p>
          <a href="${link}" style="background:#D42B2B;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0">Reset Password</a>
          <p style="color:#666;font-size:13px">If you didn't request this, please ignore this email and your password will remain unchanged.</p>
        </div>
      </div>`,
  });
};

// ── Order confirmation ────────────────────────────────────────────────────────
exports.sendOrderConfirmation = async (to, order) => {
  await sgMail.send({
    to, from: FROM,
    subject: `Order Confirmed — ${order.orderNumber} | MeiHua Mart`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#D42B2B;padding:20px;text-align:center">
          <h1 style="color:#fff;margin:0">MeiHua Mart 美华</h1>
        </div>
        <div style="padding:30px">
          <h2>Order Placed Successfully ✅</h2>
          <p><strong>Order Number:</strong> ${order.orderNumber}</p>
          <p><strong>Total:</strong> USD $${order.pricing.total.toFixed(2)}</p>
          <p><strong>Payment Status:</strong> ${order.payment.status}</p>
          <p><strong>Incoterms:</strong> ${order.shipping.incoterms}</p>
          <a href="${CLIENT}/buyer/orders/${order._id}" style="background:#D42B2B;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:16px 0">View Order</a>
        </div>
      </div>`,
  });
};

// ── New RFQ quote notification ────────────────────────────────────────────────
exports.sendNewQuoteNotification = async (to, rfq) => {
  await sgMail.send({
    to, from: FROM,
    subject: `New Quote Received for RFQ ${rfq.rfqNumber} | MeiHua Mart`,
    html: `<p>You received a new quote for RFQ <strong>${rfq.rfqNumber}</strong>. <a href="${CLIENT}/buyer/rfqs/${rfq._id}">View Quote</a></p>`,
  });
};
