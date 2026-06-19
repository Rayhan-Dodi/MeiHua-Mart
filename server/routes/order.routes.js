const express = require('express');
const router  = express.Router();

const orderCtrl = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

router.use(protect);

router.post('/',                        requireRole('buyer'), orderCtrl.createOrder);
router.get('/',                         orderCtrl.getOrders);
router.get('/:id',                      orderCtrl.getOrder);
router.patch('/:id/status',             orderCtrl.updateOrderStatus);
router.post('/:id/dispute',             requireRole('buyer'), orderCtrl.openDispute);
router.post('/:id/confirm-delivery',    requireRole('buyer'), orderCtrl.confirmDelivery);

module.exports = router;
