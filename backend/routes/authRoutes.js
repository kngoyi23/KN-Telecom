/**
 * Task Explanation: 
 *         Determining WHERE the request for authentication requests
 *         go. Defines authentication routes and directs incoming 
 *         requests to the appropriate functions in authController.js
 * 
 */

const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const requireAuth = require("../middleware/requireAuth");

//below: authentication routes
router.post("/login", authController.login);
router.get("/user_login", requireAuth, authController.getLoggedInUser);
module.exports = router;

