/**
 * Description: 
 *      This file defines the cart endpoints and connects them to 
 *      controller functions. 
 *      
 * 
 */

//below: import Express
const express = require("express");

//below: create a router to manage cart-related endpoints 
const router = express.Router();

//below: import controller containing the cart operations
const cartController = require("../controllers/cartController");

//below: import auth-middleware to prevent unauthenticated 
//          users from accessing their cart
const requireAuth = require("../middleware/requireAuth");

/**
 * =========================================================================
 *                              GET        
 * =========================================================================
 */

//below: retrieve all cart-services for the auth.ed cx
router.get("/cartServices", requireAuth, cartController.getCartServices);

//below: retreive phones from the auth.ed cx's cart 
router.get("/phoneCart", requireAuth, cartController.getPhoneCart);

//below: retrieve all TV services for the auth.ed cx's cart 
router.get("/tvServicesToCart", requireAuth, cartController.getTvServicesToCart);

//below: add a phone to the auth.ed cx's cart
router.post("/phoneCart", requireAuth, cartController.addPhoneToCart);

//below: retrieve internet services from the auth.ed cx's cart 
router.get("/internetServices_SentTo_MyCart", requireAuth, cartController.getInternetServicesToCart);

//below: retrieve available phones from cx's cart
router.get("/availableCartPhones", requireAuth, cartController.getAvailableCartPhones);

//below: retrieve cx's mobile plans from the cart 
router.get("/phoneServices", requireAuth, cartController.getPhoneServices);

//below: retrieve cx's total cart item count
router.get("/getCartCount", requireAuth, cartController.getCartCount);

/**
 * =========================================================================
 *                              POST        
 * =========================================================================
 */

/**
 * below:
 *      handle POST requests to /serviceToAdd requireAuth verifies 
 *      that the cx is logged-in before executing the 
 *      addServiceToCart controller function
 */
router.post("/serviceToAdd", requireAuth, cartController.addServiceToCart);

//below: add TV service to auth.ed cx's cart
router.post("/addTvServiceToCart", requireAuth, cartController.addTvServiceToCart);

//below: add an Intenert service to auth.ed cx's cart 
router.post("/addInternetServiceToCartArray", requireAuth, cartController.addInternetServiceToCart);

//below: add mobile plan to auth.ed cx's cart
router.post("/addMobilityService", requireAuth, cartController.addMobilityService);

//below: remove an item from the auth.ed cx's cart
router.post("/removeItemFromCart", requireAuth, cartController.removeItemFromCart);

//below: export the router so server.js can register it
module.exports = router;