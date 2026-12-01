
//below; import Express to create the checkout router
const express = require("express");

//below: create a router dedicated to checkout operations
const router = express.Router();

//below: import checkout controller functions
const checkoutController = require("../controllers/checkoutController");

//below: import authentication middleware
const requireAuth = require("../middleware/requireAuth");

//below: confirm computer and global services 
router.post("/confirmCartServices", requireAuth, checkoutController.confirmCartServices);

//below: confirm mobile services 
router.post("/confirmMobileServices", requireAuth, checkoutController.confirmMobileServices);

//below: confirm standalone device purchases
router.post("/confirmPhoneCart", requireAuth, checkoutController.confirmPhoneCart);

//below: confirm TV services
router.post("/confirmTvServices", requireAuth, checkoutController.confirmTvServices);

//below: confirm Internet services
router.post("/confirmInternetServices", requireAuth, checkoutController.confirmInternetServices);

//below: export the checkout router so server.js can register it 
module.exports = router;