// customerRoutes: 

const express = require('express');
const router = express.Router();

const customerController = require('../controllers/customerController');

router.get('/', customerController.getAllCustomers);
router.post('/', customerController.createCustomer);
router.post('/validate', customerController.validateCreation);
router.post("/validateCreation", customerController.validateCreation);

module.exports = router;

