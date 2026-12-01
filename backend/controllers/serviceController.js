/**
 * Description: 
 *              This file contains the business logic for retrieving and 
 *              removing purchased services and retrieving device and 
 *              mobile-plan information. 
 * 
 */

//below: import the MySQL connection pool 
const db = require("../db");

//below: allows controller to execute SQL queries
const runQuery = require("../utils/runQuery");

/**
 * =========================== FUNCTION =============================
 *     Function: retrieve ALL SERVICES from db and send to frontend 
 * =========================== FUNCTION =============================
 */
const getAllServices = async (req, res) => {

    console.log("Frontend called for all services");

    const customerId = req.session.userId; // correct user

    const serviceQueries = [ `
        SELECT 
        id, 
        customerId, 
        service_Name,
        service_Type,
        service_Code,
        service_Price

        FROM computerService 
        WHERE customerId = ? 
        `, 
        `
        SELECT 
        id, 
        customerId, 
        service_Name,
        service_Type,
        service_Code,
        service_Price

        FROM global_Service 
        WHERE customerId = ? 

        ` , 
        `
        SELECT 
        id, 
        customerId, 
        service_Name,
        service_Type,
        service_Code,
        service_Price

        FROM mobile_service
        WHERE customerId = ? 
            
        `,
        `
        SELECT
        id, 
        customerId, 
        deviceName AS service_Name,
        'Device' AS service_Type,
        'DEV-PURCHASE' AS service_Code,
        price AS service_Price

        FROM devices
        WHERE customerId = ?
        `,
        `
        SELECT 
        id, 
        customerId, 
        service_Name,
        service_Type,
        service_Code,
        service_Price

        FROM tv_service
        WHERE customerId = ? 
        `,
        `
        SELECT 
        id, 
        customerId, 
        service_Name,
        service_Type,
        service_Code,
        service_Price

        FROM internet_service
        WHERE customerId = ?  
        `
        ];

        const runQuery = (sql) => {
            return new Promise( 
                (resolve, reject) => {
                    db.query(sql, [customerId], (error, results) => {
                        if(error) {
                            reject(error);
                            return;
                        }
                        resolve(results);
                    });
                });
        };

        try {
            const results = await Promise.all(
                serviceQueries.map((sql) => runQuery(sql))
            );

            const allServices = results.flat();// flatten all result arrays into one array
            
            console.log("All services retrieved:");
            console.table(allServices);

            return res.status(200).json({
                success: true,
                services: allServices // single array returned
            });

        } catch (error) {
            console.error("Error retrieving services:", error);
            return res.status(500).json({
                success:false,
                message: "Could not retrieve services"
            });
        }
};

/**
 * =========================== FUNCTION =============================
 *     Function: Remove service from DB
 * =========================== FUNCTION =============================
 */
const removeService = async (req, res) => {
    console.log("Remove service route called");
    console.log("Request body:", req.body);

    const { serviceId, serviceType } = req.body;

    if (!serviceId || !serviceType) {
        return res.status(400).json({
            success: false,
            message: "Required: Service ID and Service Type"
        });
    }

    const customerId = req.session.userId;
    const normalizedType = String(serviceType).trim().toLowerCase();

    const query = (sql, values = []) => {
        return new Promise((resolve, reject) => {
            db.query(sql, values, (error, results) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(results);
            });
        });
    };

    let tableName; 

    if(normalizedType.includes("computer")){
        tableName = "computerService";
    } else if (normalizedType.includes("global")){
        tableName = "global_Service";
    } else if (normalizedType.includes("mobile")) {
        tableName = "mobile_service";
    } else if (normalizedType.includes("tv")) {
        tableName = "tv_service";
    } else if (normalizedType.includes("internet")) {
        tableName = "internet_service";
    } else if (normalizedType.includes("device")) {
        tableName = "devices";
    } else {
        return res.status(400).json({
            success: false,
            message: `Unknown service type: ${serviceType}`
        });
    }

    try {
        await query("START TRANSACTION");

        if (normalizedType.includes("mobile")) {
            await query(
                `
                    DELETE FROM deviceToPlan
                    WHERE mobilePlanId = ? 
                    AND customerId = ?
                `,
                [serviceId, customerId]
            );
        }

        if (normalizedType.includes("device")) {
            await query(

                `
                    DELETE FROM deviceToPlan 
                    WHERE deviceId = ? 
                    AND customerId = ?
                `,
                [serviceId, customerId]
            );
        }

        const result = await query(
            `
                DELETE FROM ${tableName}
                WHERE id = ? 
                AND customerId = ?
            `,
            [serviceId, customerId]
        );

        if (result.affectedRows === 0) {
            await query("ROLLBACK");
            return res.status(404).json({
                success: false,
                message: "Service was not found",
            });
        }

        await query("COMMIT");

        console.log(`Service ${serviceId} removed from ${tableName}`);

        return res.status(200).json({
            success: true, 
            message: "Service successfully removed",
        });
    } catch (error) {
        try {
            await query("ROLLBACK");
        } catch (rollbackError) {
            console.error("Rollback error:", rollbackError);
        }

        console.error("Error deleting service:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Could not remove service",
        });
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: show the user's current devices 
 * =========================== FUNCTION =============================
 */
const getUserDevices = async (req, res) => {

    //below: get cx id from authentication
    const customerId = req.session.userId;

    try {
        //below: 
        // retrieve purchased devices belonging to this cx that have 
        // no confirmed mobil plan
        
        const results = await runQuery(
            `
                SELECT
                    devices.id,
                    devices.deviceName,
                    devices.price
                FROM devices

                LEFT JOIN deviceToPlan
                    ON devices.id = deviceToPlan.deviceId
                    AND devices.customerId = deviceToPlan.customerId
                
                WHERE devices.customerId = ? 
                    AND deviceToPlan.deviceId IS NULL 
                
                ORDER BY devices.id DESC
            `,
            [customerId]
        );
        //below: retrieve pending mobile plans belonging exclusively to this cx 

        const mobileRows = await runQuery(
            `
                SELECT itemDetails
                FROM cart_items 
                WHERE customerId = ?
                    AND itemType = 'mobile'
            `,
            [customerId]
        );

        //below: store Id's of purchased devices already associated with 
        //          pending mobile plans 
        const reservedDeviceIds = new Set();

        for (const row of mobileRows) {
            //below: convert JSON string to JS obj if mySQL hasn't alreadt converted it
            const details = 
                typeof row.itemDetails === "string" 
                    ? JSON.parse(row.itemDetails)
                    : row.itemDetails;
            
            //below: only consider previous 
            // purchased KN devices associated with pending plans
            if (
                details?.phoneSource === "KN_PHONE" && 
                details.deviceId != null 
            ) {
                reservedDeviceIds.add(
                    Number(details.deviceId)
                );
            }
        }
        //below: exclude purchased devices that already have a pending mobile 
        //       plan in this cx's cart 
        const availableDevices = results.filter(
            (device) => !reservedDeviceIds.has(Number(device.id))
        );
        
        console.log("Available user devices:");
        console.table(availableDevices);

        //below: return only available purchased devices
        return res.status(200).json({
            success: true,
            devices: availableDevices
        });
    } catch (error) {

        console.error("Could not retrieve user devices: ", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve user devices"
        });
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: rerieve reg. services details 
 * =========================== FUNCTION =============================
 */
const getServicesDetails = (req, res) => {
    console.log("Services details route called");

    const customerId = req.session.userId;

    const sql = 
        `
            SELECT 
            id, 
            service_Code AS serviceCode,
            service_Name AS serviceName, 
            service_Type AS serviceType,
            'Monthly' AS purchaseType,
            service_Price AS servicePrice
            FROM computerService
            WHERE customerId = ?

            UNION ALL 

            SELECT 
            id, 
            service_Code AS serviceCode,
            service_Name AS serviceName, 
            service_Type AS serviceType,
            'Monthly' AS purchaseType,
            service_Price AS servicePrice
            FROM global_Service
            WHERE customerId = ? 

            UNION ALL

            SELECT 
            id, 
            service_Code AS serviceCode,
            service_Name AS serviceName, 
            service_Type AS serviceType,
            'Monthly' AS purchaseType,
            service_Price AS servicePrice
            FROM tv_service
            WHERE customerId = ? 

            UNION ALL 

            SELECT 
            id, 
            service_Code AS serviceCode,
            service_Name AS serviceName, 
            service_Type AS serviceType,
            'Monthly' AS purchaseType,
            service_Price AS servicePrice
            FROM internet_service
            WHERE customerId = ? 

            UNION ALL 

            SELECT 
            id, 
            service_Code AS serviceCode,
            service_Name AS serviceName, 
            service_Type AS serviceType,
            'Monthly' AS purchaseType,
            service_Price AS servicePrice
            FROM mobile_service 
            WHERE customerId = ?
        `;
    
    db.query(
        sql, [customerId, customerId, customerId, customerId, customerId],
        (error, results) => {
            if (error) {
                console.error("Error retrieving service details:", error);
                return res.status(500).json({
                    success: false, 
                    message: "Could not retrieve service details",
                });
            }

            console.log("Regular service details:");
            console.table(results);

            return res.status(200).json({
                success: true,
                services: results,
            });
        }
    );

};

/**
 * =========================== FUNCTION =============================
 *     Function: rerieve device and mobile-plan details
 * =========================== FUNCTION =============================
 */
const getDevicePlanDetails = (req, res) => {
    
    console.log("Device-plan details route called");
    
    const customerId = req.session.userId;

    const sql = 
        `
            SELECT deviceToPlan.id AS connectionId,
            deviceToPlan.phoneSource AS deviceSource,

            devices.id AS deviceId,
            devices.deviceName,
            COALESCE(devices.price, 0) AS devicePrice,

            mobile_service.id AS mobileServiceId,
            mobile_service.service_Code AS mobileServiceCode,
            mobile_service.service_Name AS mobileServiceName,
            mobile_service.service_Price AS mobileServicePrice

            FROM deviceToPlan 

            LEFT JOIN devices 
            ON deviceToPlan.deviceId = devices.id
            AND deviceToPlan.customerId = devices.customerId

            INNER JOIN mobile_service
            ON deviceToPlan.mobilePlanId = mobile_service.id
            AND deviceToPlan.customerId = mobile_service.customerId

            WHERE deviceToPlan.customerId = ? 
            ORDER BY deviceToPlan.id DESC
        `;
    
    db.query(sql, [customerId], (error, results) => {
        if (error) {
            console.error("Error retrieving device-plan details:", error);

            return res.status(500).json({
                success: false,
                message: "Could not retrieve device-plan details",
            });
        }

        console.log("Device-plan details:");
        console.table(results);

        return res.status(200).json({
            success: true, 
            devicePlans: results,
        });
    });
};

/**
 * -----------------------------------------------------------------
 * below: exporting all created functions
 * -----------------------------------------------------------------
 */

module.exports = {
    getAllServices,
    removeService,
    getUserDevices,
    getServicesDetails,
    getDevicePlanDetails
};