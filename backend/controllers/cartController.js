/**
 * Description: 
 *      This file contains the actual cart operations. 
 *      
 * 
 */

//below: import the exisying MySQL connection pool to allow the cart 
//          controller to communicate with the DB 
const db = require("../db");

//below: import the reusuable SQL query helper, 
//          to execute SQL queries
const runQuery = require("../utils/runQuery");


/**
 * =========================== FUNCTION =============================
 *      controller-function responsible for adding services 
 *      to logged-in cx's cart
 * =========================== FUNCTION =============================
 */
const addServiceToCart = async (req, res) => {

    console.log("addServiceToCart controller reached!");

    // below: get logged-in cx id from server session 
    const customerId = req.session.userId;

    //below: get services info sent by frontend (.jsx file)
    const {
        serviceName, 
        serviceType,
        serviceCode, 
        servicePrice
    } = req.body;

    // below: making sure all required services are there
    if (
        typeof serviceName !== "string" || !serviceName.trim() || 
        typeof serviceType !== "string" || !serviceType.trim() || 
        typeof serviceCode !== "string" || !serviceCode.trim() || 
        typeof servicePrice == null
    ) {
        return res.status(400).json({
            success: false,
            message: "Missing or invalid service information"
        });
    }
    //below: convert service price into a JS number
    const numericPrice = Number(servicePrice);

    //below: reject invalid price(s) before saving in sql tables
    if (
        !Number.isFinite(numericPrice) || 
        numericPrice < 0 || 
        numericPrice > 99999999.99
    ) {
        return res.status(400).json({
            success: false, 
            message: "Invalid service price"
        });
    }
    //below: nromalize servicetype to make proper comparisons 
    const normalizedType = serviceType.trim().toLowerCase();

    //below: to identify the type of service being addded
    let destinationName; 

    if (normalizedType.includes("computer")) {
        destinationName = "computer";
    } else if (normalizedType.includes("global")) {
        destinationName = "global";
    } else {
        return res.status(400).json({
            success: false,
            message: `Unknown service type: ${serviceType}`
        });
    }

    //below: prepare service object
    const newService = {
        serviceName: serviceName.trim(),
        serviceType: serviceType.trim(),
        serviceCode: serviceCode.trim(),
        servicePrice: numericPrice
    };

    try {
        // below: 
        // search DB for service in cx's cart and another cx having the same service 
        // isn't a duplicate

        const existingServices = await runQuery(
            `
                SELECT id
                FROM cart_items 
                WHERE customerId = ? 
                AND itemType = ? 
                AND serviceCode = ? 
                LIMIT 1
            `,
            [
                customerId, 
                destinationName, 
                newService.serviceCode
            ]
        );

        //below: prevent same cx from adding service twice
        if (existingServices.length > 0) {
            return res.status(409).json({
                success: false, 
                message: "This device service is already in your cart"
            });
        }

        // below: insert service into cx's DB cart
        await runQuery(
        `
            INSERT INTO cart_items    
            (
                customerId, 
                itemType, 
                serviceName, 
                serviceCode, 
                servicePrice
            )
            VALUES (?, ?, ?, ?, ?)
        `, 
        [
            customerId, 
            destinationName, 
            newService.serviceName, 
            newService.serviceCode,
            newService.servicePrice
        ]

        );

        // below: retrieve cx's computer and global services 
        const cartRows = await runQuery(
            `
                SELECT 
                    itemType,
                    serviceName,
                    serviceCode, 
                    servicePrice 
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType IN ('computer', 'global')
                ORDER BY id ASC
            `, 
            [customerId]
        );

        //below: convert DB rows into expected format by fromtend 
        const services = cartRows.map((row) => ({
            serviceName: row.serviceName, 
            serviceType: row.itemType == "computer"
                ? "Computer Service"
                : "Global Service",
            serviceCode: row.serviceCode,
            servicePrice: Number(row.servicePrice)
        }));
        //below: send response
        return res.status(201).json({
            success: true, 
            message: "Service added to cart",
            destination: destinationName,
            service: newService,
            services
        });

    } catch(error) {
        // below: DB errors posted on backend 
        console.error("Error adding service to cart:", error);
        
        return res.status(500).json({
            success: false, 
            message: "Could not add service to customer's cart"
        });
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: retrieve cx cart services
 * =========================== FUNCTION =============================
 */
const getCartServices = async (req, res) => {

    // below: get cx id from session
    const customerId = req.session.userId;
    try {
        // below: get only comp & global services for currently logged in user
        const cartRows = await runQuery(
            `
                SELECT 
                    id, 
                    itemType, 
                    serviceName, 
                    serviceCode, 
                    servicePrice
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType IN ('computer', 'global') 
                ORDER BY id ASC
            `,
            [customerId]
        );
        // below: convert SQL rows into objects that frontend expects
        const services = cartRows.map((row) => ({
            id: row.id,
            serviceName: row.serviceName,
            // below: convert stored category back to service type
            serviceType: row.itemType === "computer"
                ? "Computer Service"
                : "Global Service",
            
            serviceCode: row.serviceCode,
            //convert SQL numbers from strings to JS numbers
            servicePrice: Number(row.servicePrice)
        }));
        //below: return only cx's computer/global cart services
        return res.status(200).json({
            success: true,
            services
        });
        
    } catch (error) {
        console.error("Error retrieveing cart services: ", error);
        //below: error response for front end
        return res.status(500).json({
            success: false,
            message: "Control not retrieve cart services"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: add device to cx's DB cart 
 * =========================== FUNCTION =============================
 */

const addPhoneToCart = async (req, res) => {

    const customerId = req.session.userId;
    const {deviceName, price} = req.body
    
    console.log("Device name:", deviceName);
    console.log("Device price:", price);

    //below: validate device name and required price
    if (
        typeof deviceName !== "string" || 
        !deviceName.trim() || 
        deviceName.trim().length > 150 || 
        price === undefined || 
        price === null || 
        price === ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Valid device name and price are required"
        });
    }
    //below: turn price into a valid decimal 
    const numericPrice = Number(price);

    if (
        !Number.isFinite(numericPrice) || 
        numericPrice < 0 || 
        numericPrice > 99999999.99 || 
        Math.round(numericPrice * 100)/100 !== numericPrice
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid device price"
        });
    }
    
    try {
        //below: insert once device row belonging to this customer
        const insertResult = await runQuery(
            `
                INSERT INTO cart_items
                (
                    customerId, 
                    itemType, 
                    serviceName, 
                    servicePrice, 
                    quantity
                )
                VALUES (?, 'device', ?, ?, 1)
            `,
            [
                customerId, 
                deviceName.trim(),
                numericPrice
            ]
        );
        //below: create the frontend-compatible device object
        const device = {
            cartDeviceId: insertResult.insertId,
            customerId,
            deviceName: deviceName.trim(),
            price: numericPrice
        };

        //below: return newly added device to frontend 
        return res.status(201).json({
            success: true,
            message: "Device added to cart",
            device, 
            phoneCart: [device]
        });
    } catch (error) {
        //below: log DB errors in backend terminal
        console.error("Error adding device to cart:", error);

        //below: notify frontend if saving fails
        return res.status(500).json({
            success: false,
            message: "Could not add device to cart"
        });
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: send TV services to MyCart
 * =========================== FUNCTION =============================
 */
const getTvServicesToCart = async (req, res) => {
   
    console.log("TV services requested");

   //below: get logged-in user's id
   const customerId = req.session.userId;
   try {
        //below: retrieve only cx's TV-services from SQL (using WHERE)
        const tvRows = await runQuery(
            `
                SELECT 
                    id, 
                    serviceName, 
                    serviceCode,
                    servicePrice
                FROM cart_items
                WHERE customerId = ?
                    AND itemType = 'tv'
                ORDER BY id ASC
            `,
            [customerId]
        );
    //below: create object to send to frontend
    const tvServices = tvRows.map((row) => ({
        id: row.id,
        serviceName: row.serviceName,
        serviceType: "TV Service",
        serviceCode: row.serviceCode,
        servicePrice: Number(row.servicePrice)
    }));
    // below: send logged-in cx's services back to frontend
    return res.status(200).json({
        success: true,
        tvServices
    });
   } catch (error) {
        console.error("Error retrieving TV services:", error);
        return res.status(500).json({
            success: false,
            message: "Could not retrieve TV services"
        });
   }
};

/**
 * =========================== FUNCTION =============================
 *     Function: send intenernet services to MyCart
 * =========================== FUNCTION =============================
 */
const getInternetServicesToCart = async (req, res) => {
    console.log("Internet services requested");

    //below: get logged-in cx id
    const customerId = req.session.userId;

    try {
        //below: get only cx's Internet services
        const internetRows = await runQuery(
            `
                SELECT 
                    id, 
                    serviceName, 
                    serviceCode, 
                    servicePrice,
                    itemDetails
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'internet'
                ORDER BY id ASC
            `,
            [customerId]
        );
        //below; convert extracted DB rows into frontedn structure
        const internetServices = internetRows.map((row) => {
            //below: mssql12 may return JSON as an object or string
            const details = typeof row.itemDetails === "string" 
                ? JSON.parse(row.itemDetails)
                : (row.itemDetails || {});
            return {
                id: row.id, 
                serviceName: row.serviceName,
                //below: retrieve the original serviceType saved in MySQL 
                serviceType: details.serviceType ?? null,
                serviceCode: row.serviceCode,
                servicePrice: Number(row.servicePrice)
            };
        });
        //below: send cx services
        return res.status(200).json({
            success: true, 
            internetServices: internetServices
        });
    } catch (error) {
        console.error("Error retrieving Internet services: ", error );
        return res.status(500).json({
            success: false, 
            message: "Could not retrieve Internet services"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: retrieve all phones from the authenticated cx's cart
 * =========================== FUNCTION =============================
 */

const getPhoneCart = async (req, res) => {
    const customerId = req.session.userId;

    try {
        const deviceRows = await runQuery(
            `
                SELECT
                    id, 
                    customerId, 
                    serviceName,
                    servicePrice
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'device'
                ORDER BY id ASC
            `,
            [customerId]
        );
        const phoneCart = deviceRows.map((row) => ({
            cartDeviceId: row.id,
            customerId: row.customerId,
            deviceName: row.serviceName,
            price: Number(row.servicePrice)
        }));
        return res.status(200).json({
            success: true,
            phoneCart
        });
    } catch (error) {
        console.error("Error retrieving phone cart:", error);

        return res.status(500).json({
            success: false, 
            message: "Could not retrieve phone cart"
        });
    }
}; 

/**
 * =========================== FUNCTION =============================
 *     Function: route for phone-plan popup
 * =========================== FUNCTION =============================
 */
const getAvailableCartPhones = async (req, res) => {

    const customerId = req.session.userId;

    try {
        //below; retreive only this cx's cart-devices from mySQL 
        const deviceRows = await runQuery(
            `
                SELECT 
                    id, 
                    customerId, 
                    serviceName,
                    servicePrice
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'device'
                ORDER BY id ASC
            `,
            [customerId]
        );
        //below: retrieve only this cx's saved mobile-plan cart records
        const mobileRows = await runQuery(
            `
                SELECT 
                    itemDetails
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'mobile'
            `, 
            [customerId]
        );
        //below: create a collection of device ID's already linked to mobile plans 
        const usedCartDeviceIds = new Set();

        //below: check each mobile plan's saved info 
        for (const row of mobileRows) {
            //below: incase mySQL returns a string or object
            const details = typeof row.itemDetails === "string"
            ? JSON.parse(row.itemDetails)
            : row.itemDetails;

            //below: reserve only devices linked through CART_PHONE
            if (
                details?.phoneSource === "CART_PHONE" &&
                details.cartDeviceId != null
            ) {
                usedCartDeviceIds.add(Number(details.cartDeviceId));
            }
        }
        //below: remove devices that already have mobile-plan attached to them
        const availableCartPhones = deviceRows
                .filter((row) => !usedCartDeviceIds.has(Number(row.id)))
                .map((row) => ({
                    //below: preserve the frontend's existing device structure
                    cartDeviceId: row.id, 
                    customerId: row.customerId,
                    deviceName: row.serviceName,
                    price: Number(row.servicePrice)
                }));
        
        //below: return the cx's available phones to frontend
        return res.status(200).json({
            success: true, 
            phoneCart: availableCartPhones
        });

    } catch (error) {
        //below: display DB or JSON parsing errors
        console.error("Error retrieving available cart phones: ", error);
        //below: notify frontend if retrieval fails
        return res.status(500).json({
            success: false,
            message: "Could not retrieve available cart phones"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: send device cart back to front 
 * =========================== FUNCTION =============================
 */

const getPhoneServices = async (req, res) => {
   
    //below: identify the currently logged-in cx
    const customerId = req.session.userId;

    try {
        //below: retrieve only this cx's mobile-plans from SQL table
        const mobileRows = await runQuery(
            `
                SELECT 
                    id,
                    customerId,
                    serviceName,
                    serviceCode,
                    servicePrice,
                    itemDetails
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'mobile'
                ORDER BY id ASC
            `,
            [customerId]
        );
        //below: convert DB rows into frontend-compatible mobile-plans 
        const phoneServices = mobileRows.map((row) => {
            //below: MySQL JSON may be returned as an object or string 
            const details = typeof row.itemDetails === "string"
                ? JSON.parse(row.itemDetails)
                : (row.itemDetails || {});
            
            //below: preserve the properties expected by My_Cart.jsx
            return {
                cartItemId: row.id,
                serviceName: row.serviceName,
                serviceType: row.serviceType || "Mobile",
                serviceCode: row.serviceCode,
                servicePrice: Number(row.servicePrice),
                phoneSource: details.phoneSource || null,
                deviceId: details.deviceId ?? null,
                cartDeviceId: details.cartDeviceId ?? null
            };
        });
        //below: return only the logged-in cx's mobile-plans
        return res.status(200).json({
            success: true,
            phoneServices
        });
    } catch (error) {
        //below: log DB or JSON parsing errors
        console.error("Error retrieving mobile plans:", error);

        //below: notify frontend if retrieval fails
        return res.status(500).json({
            success: false, 
            message: "Could not retrieve mobile plans"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: show the user's current devices
 * =========================== FUNCTION =============================
 */
const getCartCount = async (req, res) => {

    //below: get cx id from authentication
    const customerId = req.session.userId;

    try {
        //below: count only cart items that belong to this cx
        // COALESCE returns 0 if SUM() has no rows to count
        const results = await runQuery(
            `
                SELECT COALESCE (SUM(quantity), 0) AS totalCartItems
                FROM cart_items
                WHERE customerId = ?
            `,
            [customerId]
        );
        // below: convert SQL result into JS number
        const totalCartItems = Number(results[0].totalCartItems);
        // below: send count as JSON object back to frontend
        return res.status(200).json({
            success: true,
            cartCount: totalCartItems
        });
        
    } catch (error) {
        console.error("Error retrieving cart count: ", error);
        return res.status(500).json({
            success: false, 
            message: "Could not retrieve cart count"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: add TV service to cart-table
 * =========================== FUNCTION =============================
 */
const addTvServiceToCart =  async (req, res) => {
    //below: getting the cx
    const customerId = req.session.userId;
    //below: get TV service from front-end
    const {
        serviceName, 
        serviceType,
        serviceCode,
        servicePrice
    } = req.body;
    //below: make sure require fields have valid values
    if (
        typeof serviceName !== "string" || !serviceName.trim() || 
        typeof serviceType !== "string" || !serviceType.trim() ||
        typeof serviceCode !== "string" || !serviceCode.trim() || 
        !serviceCode.trim() || servicePrice == null 
    ) {
        return res.status(400).json({
            success: false,
            message: "Missing or invalid TV service information"
        });
    }
    //below: convert price to a number and check that it is valid
    const numericPrice = Number(servicePrice);
    if (
        !Number.isFinite(numericPrice)||
        numericPrice < 0 || numericPrice > 99999999.99
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid TV service price"
        }); 
    }
    //below: creating tv_service object
    const tv_service = {
        serviceName: serviceName.trim(),
        serviceType: serviceType.trim(),
        serviceCode: serviceCode.trim(),
        servicePrice: numericPrice
    };

    try {
        //below: check if cx has TV service already
        const existingServices = await runQuery(
            `
                SELECT id 
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'tv'
                    AND serviceCode = ? 
                LIMIT 1
            `,
            [customerId, tv_service.serviceCode]
        );
        //below: rejct duplicate TV-service for this cx
        if (existingServices.length > 0) {
            return res.status(409).json({
                success: false, 
                message: "This TV service is already in your cart"
            });
        }
        //below: save TV-service in DB under this cx's ID 
        await runQuery(
            `
                INSERT INTO cart_items
                (
                    customerId, 
                    itemType, 
                    serviceName, 
                    serviceCode, 
                    servicePrice
                )
                VALUES (?, 'tv', ?, ?, ?)
            `,
            [
                customerId, 
                tv_service.serviceName, 
                tv_service.serviceCode,
                tv_service.servicePrice
            ]
        );
        // below: retrieve only this customer's TV cart items.
        const tvRows = await runQuery(
            `
                SELECT  
                    serviceName,
                    serviceCode,
                    servicePrice
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'tv'
                ORDER BY id ASC 
            `,
            [customerId]
        );
        // below: create object to send back to frontend
        const tvServices = tvRows.map((row) => ({
            serviceName: row.serviceName,
            serviceType: row.serviceType,
            serviceCode: row.serviceCode,
            servicePrice: Number(row.servicePrice)
        }));
        // below: msg for frontend
        return res.status(201).json({
            success: true, 
            message: "TV service added",
            tv_services: tvServices
        });
    } catch (error) {
        console.error("Error adding TV service to cart", error);

        return res.status(500).json({
            success: false,
            message: "Could not add TV service to cart"
        });
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: add internet service to cart-table
 * =========================== FUNCTION =============================
 */
const addInternetServiceToCart =  async (req, res) => {
    console.log("Add Internet service route called!");
    
    // below: identify logged-in cx by current session
    const customerId = req.session.userId;
    //below: get internet service from frontend 
    const {
        serviceName, 
        serviceType,
        serviceCode,
        servicePrice
    } = req.body;

    //below: validate required service information
    if (
        typeof serviceName !== "string" || !serviceName.trim() || 
        typeof serviceType !== "string" || !serviceType.trim() || 
        typeof serviceCode !== "string" || !serviceCode.trim() || 
        servicePrice === null || servicePrice === undefined || 
        servicePrice === ""
    ) {
        return res.status(400).json({
            success: false,
            message: "Valid Internet service information is required"
        });
    }
    // below; convert price to JS number 
    const numericPrice = Number(servicePrice);
    //below: making sure numericPrice is within number-bounds
    if (
        !Number.isFinite(numericPrice) || 
        numericPrice < 0 || numericPrice > 99999999.99
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid Internet service price"
        });
    }
    // below; create service object to sent to frontend
    const internet_service = {
        serviceName: serviceName.trim(),
        serviceType: serviceType.trim(),
        serviceCode: serviceCode.trim(),
        servicePrice: numericPrice
    };

    try {
        //below: check if cx already has internet service
        const existingServices = await runQuery(
            `
                SELECT id
                FROM cart_items 
                WHERE customerId = ? 
                    AND itemType = 'internet'
                    AND serviceCode = ?
                LIMIT 1
            `,
            [customerId, internet_service.serviceCode]
        );
        if (existingServices.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This Internet service is already"
            });
        }
        //below; save service in SQL under this cx ID
        await runQuery(
            `
                INSERT INTO cart_items 
                (
                    customerId, 
                    itemType, 
                    serviceName, 
                    serviceCode,
                    servicePrice,
                    itemDetails
                )
                VALUES (?, 'internet', ?, ?, ?, ?)
            `,
            [
                customerId,
                internet_service.serviceName,
                internet_service.serviceCode,
                internet_service.servicePrice,

                //below: convert the extra service into JSON 
                JSON.stringify({
                    serviceType: internet_service.serviceType
                })
            ]
        );
        // below: retrieve only this cx's internet_service
        const internetRows = await runQuery(
            `
                SELECT 
                    id, 
                    serviceName, 
                    serviceCode, 
                    servicePrice
                FROM cart_items 
                WHERE customerId = ? 
                    AND itemType = 'internet'
                ORDER BY id ASC
            `,
            [customerId]
        );
        //below; preserve existing service object
        const internetServices = internetRows.map((row) => ({
            id: row.id,
            serviceName: row.serviceName,
            serviceType: "Internet Service",
            serviceCode: row.serviceCode,
            servicePrice: Number(row.servicePrice)
        }));

        return res.status(201).json({
            success: true,
            message: "Internet Service added",
            internet_services: internetServices     
        });
    } catch (error) {
        console.error("Error adding Internet service to cart:", error);
        return res.status(500).json({
            success: false, 
            message: "Could not add Internet service to cart"
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: send device cart back to front
 * =========================== FUNCTION =============================
 */
const addMobilityService =  async (req, res) => {

    //below: identify the logged-in cx
    const customerId = req.session.userId;

    //below: retrieve mobile-plan and phone info from frontend
    const {
        serviceName, 
        serviceType,
        serviceCode,
        servicePrice,
        phoneSource,
        deviceId,
        cartDeviceId
    } = req.body;

    //below: validate required mobile-plan info 
    if (
        typeof serviceName !== "string" || 
        !serviceName.trim() || 
        serviceName.trim().length > 150 || 
        typeof serviceType !== "string" || 
        !serviceType.trim() || 
        typeof serviceCode !== "string" || 
        !serviceCode.trim() || 
        serviceCode.trim().length > 100 || 
        servicePrice == null || 
        servicePrice === "" || 
        !phoneSource
    ) {
        return res.status(400).json({
            success: false, 
            message: "Valid mobile-service information is required"
        });
    }
    //below: convert the service price to number
    const numericPrice = Number(servicePrice);

    //below: make sure price is valid (DECIMAL not more tahn 2 spaces)
    if(
        !Number.isFinite(numericPrice) || 
        numericPrice < 0 || 
        numericPrice > 99999999.99 || 
        Math.abs(numericPrice * 100 - Math.round(numericPrice * 100)) > 0.000001
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid mobile-service price"
        });
    }

    //below: accept only supported phone sources
    if(!["OWN_PHONE", "KN_PHONE", "CART_PHONE"].includes(phoneSource)) {
        return res.status(400).json({
            success: false,
            message: "Invalid phone source"
        });
    }
    //below: validate ID's for phoneSources that require them
    const selectedDeviceId = Number(deviceId);
    const selectedCartDeviceId = Number(cartDeviceId);

    if (
        phoneSource === "KN_PHONE" && 
        (!Number.isSafeInteger(selectedDeviceId) || selectedDeviceId <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please select an existing KN phone"
        });
    }
    if (
        phoneSource === "CART_PHONE" && 
        (!Number.isSafeInteger(selectedCartDeviceId) || selectedCartDeviceId <= 0)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please select a phone from your cart"
        });
    }

    try {
        //below: verify that the selected purchased KN phone 
        //          belongs exclusively to this authenticated cx
        if (phoneSource === "KN_PHONE") {
            const selectedPhones = await runQuery(
                `
                    SELECT id
                    FROM devices
                    WHERE id = ? 
                        AND customerId = ? 
                    LIMIT 1
                `,
                [selectedDeviceId, customerId]
            );
            //below: reject a nonexistent phone or a phone belonging to another cx
            if (selectedPhones.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "The selected KN phone was not found"
                });
            }
            //below: check whether the purchased KN phone already ha a 
            //          confirmed mobile plan
            const confirmedPlans = await runQuery(
                `
                    SELECT id
                    FROM deviceToPlan
                    WHERE deviceId = ?
                        AND customerId = ?
                    LIMIT 1
                `,
                [selectedDeviceId, customerId]
            );
            //below: prevent assigning another mobile plan to a phone 
            // that already has a confirmed plan
            if (confirmedPlans.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "This KN phone already has a confirmed mobile plan"
                });
            }
        }

        //below: confirm a CART_PHONE exists in this cx's DB cart
        if (phoneSource === "CART_PHONE") {
            const selectedPhones = await runQuery(
                `
                    SELECT id 
                    FROM cart_items
                    WHERE id = ? 
                        AND customerId = ? 
                        AND itemType = 'device'
                    LIMIT 1
                `,
                [selectedCartDeviceId, customerId]
            );
            //below: reject a missing phone or another customer's phone
            if (selectedPhones.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "The selected cart phone was not found"
                });
            }
        }
        //below: retrieve this cx's mobile plans already in the cart
        const mobileRows = await runQuery(
            `
                SELECT 
                    serviceCode,
                    itemDetails
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'mobile'
            `,
            [customerId]
        );
        //below: parse each plan's saved phone association
        const existingPlans = mobileRows.map((row) => ({
            serviceCode: row.serviceCode,
            details: typeof row.itemDetails === "string"
            ? JSON.parse(row.itemDetails)
            : (row.itemDetails || {})
        }));
        //below: prevent assiging multiple cart plans to the same KN phone
        if (phoneSource === "KN_PHONE") {
            const phoneAlreadyUsed = existingPlans.some(
                (plan) => 
                    plan.details.phoneSource === "KN_PHONE" && 
                    Number(plan.details.deviceId) === selectedDeviceId
            );
            
            if (phoneAlreadyUsed) {
                return res.status(409).json({
                    success: false,
                    message: "This existing phone already has a plan in your cart"
                });
            }
        }
        //below: prevent assiging multiple cart plans to the same cart phone
        if (phoneSource === "CART_PHONE") {
            const cartPhoneAlreadyUsed = existingPlans.some(
                (plan) => 
                    plan.details.phoneSource === "CART_PHONE" && 
                    Number(plan.details.cartDeviceId) === selectedCartDeviceId
            );
            
            if (cartPhoneAlreadyUsed) {
                return res.status(409).json({
                    success: false, 
                    message: "This cart phone already has a mobile plan"
                });
            }
        }
        //below: preserve the original duplicate-plan rules
        const mobilePlanAlreadyExists = existingPlans.some((plan) => {
            //below: only compare plans with matching service codes
            if (plan.serviceCode !== serviceCode.trim()) {
                return false;
            }
            if (phoneSource === "KN_PHONE") {
                return (
                    plan.details.phoneSource === "KN_PHONE" && 
                    Number(plan.details.deviceId) === selectedDeviceId
                );
            }
            if (phoneSource === "CART_PHONE") {
                return (
                    plan.details.phoneSource === "CART_PHONE" && 
                    Number(plan.details.cartDeviceId) === selectedCartDeviceId
                );
            }
            //below: preserve the existing OWN_PHONE duplicate rule 
            if (phoneSource === "OWN_PHONE") {
                return plan.details.phoneSource === "OWN_PHONE";
            }
            return false;
        });
        //below: reject a duplicate mobile plan
        if (mobilePlanAlreadyExists) {
            return res.status(409).json({
                success: false,
                message: "This mobile plan is already in your cart"
            });
        }

        //below: preserve the frontend-compatible mobile-plan object
        const mobile_service = {
            serviceName: serviceName.trim(),
            serviceType: serviceType.trim(),
            serviceCode: serviceCode.trim(),
            servicePrice: numericPrice,
            phoneSource,
            deviceId: phoneSource === "KN_PHONE"
                ? selectedDeviceId 
                : null,
            cartDeviceId: phoneSource === "CART_PHONE"
                ? selectedCartDeviceId
                : null
        };

        //below: save phone association details in the JSON column 
        const itemDetails = JSON.stringify({
            serviceType: mobile_service.serviceType,
            phoneSource: mobile_service.phoneSource,
            deviceId: mobile_service.deviceId,
            cartDeviceId: mobile_service.cartDeviceId
        });
        
        // below: insert cx's mobile-plan into MySQL
        const insertResult = await runQuery(
            `
                INSERT INTO cart_items
                (
                    customerId, 
                    itemType,
                    serviceName,
                    serviceCode,
                    servicePrice,
                    quantity,
                    itemDetails
                )
                VALUES (?, 'mobile', ?, ?, ?, 1, ?)
            `,
            [
                customerId, 
                mobile_service.serviceName,
                mobile_service.serviceCode,
                mobile_service.servicePrice,
                itemDetails
            ]
        );
        //below: attach the new DB cart-row ID to the response
        mobile_service.cartItemId = insertResult.insertId;

        //below: return the newly saved plan to the frontend 
        return res.status(201).json({
            success: true,
            message: "Mobility service(s) added",
            mobile_service,
            mobile_services: [mobile_service]
        });
    } catch (error) {
        //below: log DB errors in the backend terminal 
        console.error("Error adding mobility service:", error);

        //below: notify the frontend if saving fails
        return res.status(500).json({
            success: false,
            message: "Could not add mobility service"
        });
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: Remove item from cart 
 * =========================== FUNCTION =============================
 */
const removeItemFromCart = async (req, res) => {

    //below: retrieve information sent by frontend
    const { serviceType, serviceName, cartItemId } = req.body; 

    //below: make sure front end gave the required info
    if (
        typeof serviceType !== "string" || 
        typeof serviceName !== "string" || 
        !serviceType.trim() || 
        !serviceName.trim()
    ) {
        return res.status(400).json({
            success: false, 
            message: "serviceType and serviceName are required"
        });
    }

    const type = serviceType.trim().toLowerCase(); 
    //below: retrieve cx's ID from session
    const customerId = req.session.userId;

    //below: match frontend's serviceType to DB catgeory 
    let itemType;
    
    if (type.includes("computer")){
        itemType = "computer";
    }
    else if (type.includes("global")){
        itemType = "global";
    }
    else if (type.includes("tv")){
        itemType = "tv";
    }
    else if (type.includes("internet")){
        itemType = "internet";
    }
    else if (type.includes("mobile")) {
        itemType = "mobile";
    }
    else if (type.includes("device")) {
        itemType = "device";
    }
    else {
        return res.status(400).json({
            success: false,
            message: "Invalid cart category"
        });
    }
    //below: mobile plans and devices require a unique cart Id
    if (itemType === "mobile" || itemType === "device") {
        if (!Number.isSafeInteger(cartItemId) || cartItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "A valid cartItemId is required"
            });
        }
    }
    
    let connection; 
    let transactionStarted = false;

    try {

        // ------------------ DEVICE REMOVAL --------------------//
        if (itemType === "device") {
            //below: retrieve dedicated connection from mySQL pool 
            connection = await db.promise().getConnection();

            //below: start transaction so both deletions happen together 
            await connection.beginTransaction();
            transactionStarted = true;

            //below: lock this cx's mobile and device cart rows 
            const [cartRows] = await connection.query(
                `
                    SELECT id, itemType, itemDetails
                    FROM cart_items
                    WHERE customerId = ? 
                        AND itemType IN ('mobile', 'device')
                    ORDER BY id ASC
                    FOR UPDATE 
                `,
                [customerId]
            );
            //below: verify selected phone belongs to logged-in cx 
            const selectedDevice = cartRows.find(
                (row) => 
                    row.itemType === "device" && Number(row.id) === cartItemId
            );

            //below: reject if phone does not exist in cx's cart
            if (!selectedDevice) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: "Device not found in your cart"
                });
            }
            //below: delete mobile plans associated with selected cart phone
            const [mobileResult] = await connection.query(
                `
                    DELETE FROM cart_items
                    WHERE customerId = ? 
                        AND itemType = 'mobile'
                        AND JSON_UNQUOTE (
                            JSON_EXTRACT(itemDetails, '$.phoneSource')
                        ) = 'CART_PHONE'
                        AND JSON_UNQUOTE(
                            JSON_EXTRACT(itemDetails, '$.cartDeviceId')
                        ) = ?
                `,
                [customerId, String(cartItemId)]
            );
            //below: delete the seleted phone from this cx's cart 
            const [deviceResult] = await connection.query(
                `
                    DELETE FROM cart_items
                    WHERE id = ? 
                        AND customerId = ?
                        AND itemType = 'device'
                `,
                [cartItemId, customerId]
            );

            //below: make sure exactly one phone was deleted 
            if (deviceResult.affectedRows !== 1) {
                throw new Error("Could not remove selected device");
            }

            //below: permenantly save both deletions
            await connection.commit();
            transactionStarted = false;

            return res.status(200).json({
                success: true, 
                message: mobileResult.affectedRows > 0
                    ? "Device and associated mobile plan removed from cart"
                    : "Device removed from cart",
                
                removedDeviceId: cartItemId,
                removedMobilePlans: mobileResult.affectedRows
            });
        }

        // ------------------ MOBILE PLAN REMOVAL --------------------//

        if (itemType === "mobile") {
            //below: delete only selected mobile plan (not phone)
            const result = await runQuery(
                `
                    DELETE FROM cart_items
                    WHERE id = ? 
                        AND customerId = ? 
                        AND itemType = 'mobile'
                `,
                [cartItemId, customerId]
            );
            //below: reject if mobile plan does not belong to cx 
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Mobile plan not found in your cart"
                });
            }
            return res.status(200).json({
                success: true,
                message: "Mobile plan removed from cart",
                removedMobilePlanId: cartItemId
            });
        }

        // ------------------ COMP / GLOBAL / TV / INTERNET REMOVAL --------------------//

        // below: delete a matching item owned by this specific cx only
        const result = await runQuery(
            `
                DELETE FROM cart_items
                WHERE customerId = ? 
                    AND itemType = ? 
                    AND serviceName = ?
                LIMIT 1
            `,
            [customerId, itemType, serviceName]
        );
        //below: if no row matched 
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found in your cart"
            });
        }
        
        return res.status(200).json({
            success: true, 
            message: "Item removed from cart"
        });

    } catch (error) {

        //below: undo deletions if transaction failed
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback error: ", rollbackError);
                
                //below: discard connection if rollback failed
                connection.destroy();
                connection = null;
            }
        }

        console.error("Error removing cart item: ", error);

        return res.status(500).json({
            success: false,
            message: "Could not remove item from cart"
        });
    } finally {
        //below: return dedicated connection to mySQL pool
        if (connection) {
            connection.release();
        }
    }
};


//below: export cart controller functions so they can be 
//          accessed by cartRoutes.js
module.exports = {
    addServiceToCart,
    getCartServices,
    addPhoneToCart,
    getPhoneCart,
    getTvServicesToCart,
    getInternetServicesToCart,
    getAvailableCartPhones,
    getPhoneServices,
    getCartCount,
    addTvServiceToCart,
    addInternetServiceToCart,
    addMobilityService,
    removeItemFromCart
};
