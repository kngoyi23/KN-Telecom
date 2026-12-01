/**
 * Description:
 *              This file defines the service and device endpoints 
 *              and connects them to their controller functions. 
 */

//below: import Express 
const express = require("express");

//below: create the service router
const router = express.Router(); 

//below: import service controller functions
const serviceController = require("../controllers/serviceController");

//below: import auth-middle ware
const requireAuth = require("../middleware/requireAuth");

//below: retrieve all purchased services
router.get("/getAllServices", requireAuth, serviceController.getAllServices);

//below: remove a purchased service or device
router.delete("/removeService", requireAuth, serviceController.removeService);

//below: retrieve cx's available purchased devices
router.get("/userDevices", requireAuth, serviceController.getUserDevices);

//below: retrieve purchased service details 
router.get("/servicesDetails", requireAuth, serviceController.getServicesDetails);

//below: retrieve device and mobile-plan associations
router.get("/devicePlanDetails", requireAuth, serviceController.getDevicePlanDetails);

//below: export the router for server.js to be able to register it
module.exports = router;