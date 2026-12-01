const db = require("../db");

/**
 * =========================== FUNCTION =============================
 *     Function: to add services to db 
 * =========================== FUNCTION =============================
 */
const confirmCartServices = async (req, res) => {
    console.log("Confirm cart services route called");

    const customerId = req.session.userId; 
    let connection;

    try {
        connection = await new Promise((resolve, reject) => {
            db.getConnection((error, conn) => {
                if (error) return reject(error);
                resolve(conn);
            })
        });
        await new Promise((resolve, reject) => {
            connection.beginTransaction((error) => {
                if (error) return reject(error);
                resolve();
            });
        });
        //below: retrieve only this cx's services
        const cartRows = await new Promise((resolve, reject) => {
            connection.query(
                `
                    SELECT 
                        id, 
                        serviceName, 
                        itemType,
                        serviceCode,
                        servicePrice
                    FROM cart_items
                    WHERE customerId = ?
                        AND itemType IN ('computer', 'global')
                    ORDER BY id ASC
                    FOR UPDATE
                `,
                [customerId], (error, rows) => {
                    if (error) return reject(error);
                    resolve(rows);
                }
            );
        });
        //below: do not proceed if cx has no item for this route
        if (cartRows.length === 0) {
            await new Promise((resolve, reject) => {
                connection.rollback((error) => {
                    if (error) return reject(error);
                    resolve();
                });
            });
            return res.status(400).json({
                success: false,
                message: "No computer or global services found in your cart"
            });
        }
        //below: separate the two categories for their respective tables
        const computerRows = cartRows.filter(
            (item) => item.itemType === "computer"
        );
        
        const globalRows = cartRows.filter(
            (item) => item.itemType === "global"
        );
        //below: save computer services for this specific cx
        if (computerRows.length > 0) {
            const computerValues = computerRows.map((item) => [
                customerId, 
                item.serviceName,
                "Computer Service",
                item.serviceCode,
                item.servicePrice
            ]);
            await new Promise((resolve, reject) => {
                connection.query(
                    `
                        INSERT INTO computerService
                        (
                            customerId,
                            service_Name,
                            service_Type,
                            service_Code,
                            service_Price
                        )
                        VALUES ?
                    `,
                    [computerValues],
                    (error) => {
                        if (error) return reject(error);
                        resolve();
                    }
                );
            });
        }
        // below: save global services for this cx
        if (globalRows.length > 0) {
            const globalValues = globalRows.map((item) => [
                customerId,
                item.serviceName,
                "Global Service",
                item.serviceCode,
                item.servicePrice
            ]);
            await new Promise((resolve, reject) => {
                connection.query(
                    `
                        INSERT INTO global_service
                        (
                            customerId,
                            service_Name,
                            service_Type,
                            service_Code,
                            service_Price
                        )
                        VALUES ?
                    `,
                    [globalValues],
                    (error) => {
                        if (error) return reject(error);
                        resolve();
                    }
                );
            });
        }
        //below: remove only the cart rows that were selected for this checkout
        const cartIds = cartRows.map((item) => item.id);
        const placeholders = cartIds.map(() => "?").join(", ");

        await new Promise((resolve, reject) => {
            connection.query(
                `
                    DELETE FROM cart_items
                    WHERE customerId = ? 
                        AND id IN (${placeholders})
                `,
                [customerId, ...cartIds],
                (error) => {
                    if (error) return reject(error);
                    resolve(); 
                }
            );
        });
        await new Promise((resolve, reject) => {
            connection.commit((error) => {
                if(error) return reject(error);
                resolve();
            });
        });
        return res.status(200).json({
            success: true,
            message: "Services were successfully added",
            insertedCompServices: computerRows.length,
            insertedGlobalServices: globalRows.length,
        });
    } catch (error) {
        console.error("Error confirming computer/global services: ", error);
        //below: if checkout fails undo all changes made in this transaction
        if (connection) {
            await new Promise((resolve) => {
                connection.rollback(() => resolve());
            });
        }
        return res.status(500).json({
            success: false,
            message: "Could not save computer/global services"
        });
    } finally {
        //below: always returm dedicated connection to the pool
        if (connection) {
            connection.release();
        }
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: add mobile services from cart to DB 
 * =========================== FUNCTION =============================
 */
const confirmMobileServices = async (req, res) => {
    
    //below: identify the currently logged-in cx
    const customerId = req.session.userId;

    //below: declare the DB connection
    let connection;
    let transactionStarted = false;

    try {
        //below: get one connection from mySQL pool 
        connection = await db.promise().getConnection(); 

        //below: begin a transaction on this specific connection
        await connection.beginTransaction(); 
        transactionStarted = true;

        //below: retrieve and lock cx's mobile plans and devices
        const [cartRows] = await connection.query(
            `
                SELECT 
                    id, 
                    itemType,
                    serviceName,
                    serviceCode,
                    servicePrice,
                    itemDetails
                FROM cart_items
                WHERE customerId = ? 
                    AND itemType IN ('mobile', 'device')
                ORDER BY id ASC 
                FOR UPDATE
            `,
            [customerId]
        );

        const mobileRows = cartRows.filter(
            (row) => row.itemType === "mobile"
        );
        const deviceRows = cartRows.filter(
            (row) => row.itemType === "device"
        );

        //below: reject checkout if cx has no mobile plans
        if (mobileRows.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: "There are no mobile services to confirm"
            });
        }
        //below: track successfully processed cart rows
        const confirmedMobileIds = [];
        const confirmedCartDeviceIds = new Set();

        //below: process only this cx's mobile plans
        for (const service of mobileRows) {
            //below: retrieve saved phone association
            const details = typeof service.itemDetails === "string"
                ? JSON.parse(service.itemDetails)
                : (service.itemDetails || {});

            const phoneSource = details?.phoneSource;

            //below: reject unsupported phone sources
            if (
                !["OWN_PHONE", "KN_PHONE", "CART_PHONE"].includes(phoneSource)
            ) {
                throw new Error("Invalid phone source");
            }

            //below: validate values against mobile_service column limits
            const servicePrice = Number(service.servicePrice);

            if (
                !service.serviceName || 
                service.serviceName.length > 50 || 
                typeof details.serviceType !== "string" || 
                !details.serviceType.trim() || 
                details.serviceType.length > 50 || 
                !service.serviceCode || 
                service.serviceCode.length > 50 || 
                !Number.isFinite(servicePrice) || 
                servicePrice < 0 || 
                servicePrice > 999.99 
            ) {
                throw new Error("Invalid mobile-service information");
            }

            //below: OWN_PHONE keeps a null device Id
            let finalDeviceId = null;

            //=================== KN_PHONE =================//
            if (phoneSource === "KN_PHONE") {
                //below: retrieve selected purchased deviceId
                const selectedDeviceId = Number(details.deviceId);
                
                //below: verify that purchased phone belongs to this cx 
                const [ownedDevices] = await connection.query(
                    `
                        SELECT id
                        FROM devices 
                        WHERE id = ? 
                            AND customerId = ? 
                        FOR UPDATE 
                    `,
                    [selectedDeviceId, customerId]
                );
                if (ownedDevices.length === 0) {
                    throw new Error("Selected KN phone does not belong to this cx ");
                }
                //below: check whether the purchased device already has a plan 
                const [existingLinks] = await connection.query(
                    `
                        SELECT id
                        FROM deviceToPlan 
                        WHERE deviceId = ? 
                        FOR UPDATE 
                    `,
                    [selectedDeviceId]
                );
                if (existingLinks.length > 0) {
                    throw new Error("This KN phone already has a mobile plan");
                }
                finalDeviceId = ownedDevices[0].id;
            }
            //-------------------- CART PHONE -----------------------//
            if (phoneSource === "CART_PHONE") {
                //below: identify the selected cart device
                const selectedCartDeviceId = Number(details.cartDeviceId);
                //below: prevent purchase of same cart-phone twice
                if (confirmedCartDeviceIds.has(selectedCartDeviceId)) {
                    throw new Error("Multiple mobile plans reference the same cart phone");
                }
                //below: locate the phone within this cx's locked cart
                const cartPhone = deviceRows.find(
                    (row) => Number(row.id) === selectedCartDeviceId
                );

                if (!cartPhone) {
                    throw new Error(`Cart phone not found: ${selectedCartDeviceId}`);
                }
                //below: validate the device name again the devices table
                if (!cartPhone.serviceName || cartPhone.serviceName.length > 100) {
                    throw new Error("Invalid device name");
                }
                //below: purchase the cartphone under thhis cx's ID
                const [deviceResult] = await connection.query(
                    `
                        INSERT INTO devices 
                        (
                            customerId, 
                            deviceName, 
                            price
                        )
                        VALUES (?, ?, ?)
                    `,
                    [
                        customerId,
                        cartPhone.serviceName,
                        cartPhone.servicePrice
                    ]
                );
                //below: retrieve the newly purchased device Id
                finalDeviceId = deviceResult.insertId;

                //below: remember which cart device was purchased
                confirmedCartDeviceIds.add(selectedCartDeviceId);
            }
            //----------------- PURCHASED MOBILE PLAN --------------------
            
            //below: insert the mobile plan into the purchased services table
            const [mobileResult] = await connection.query(
                `
                    INSERT INTO mobile_service
                    (
                        customerId, 
                        service_Name,
                        service_Type,
                        service_Code,
                        service_Price
                    )
                    VALUES (?, ?, ?, ?, ?)
                `,
                [
                    customerId,
                    service.serviceName,
                    details.serviceType,
                    service.serviceCode,
                    servicePrice
                ]
            );
            //below: retrieve the newly purchased mobile-plan Id
            const mobilePlanId = mobileResult.insertId;

            //below: create the relationship between phone and mobile-plan 
            await connection.query(
                `
                    INSERT INTO deviceToPlan
                    (
                        customerId, 
                        deviceId,
                        mobilePlanId,
                        phoneSource
                    )
                    VALUES (?, ?, ?, ?)
                `,
                [
                    customerId,
                    finalDeviceId,
                    mobilePlanId,
                    phoneSource
                ]
            );
            //below: remember which mobile cart row was processed
            confirmedMobileIds.push(service.id);
        }
        //---------------- REMOVE PURCHASED CART ITEMS -------------------//
        //below: remove only successfully processed mobile plans
        for (const mobileId of confirmedMobileIds) {
            await connection.query(
                `
                    DELETE FROM cart_items 
                    WHERE id = ? 
                        AND customerId = ? 
                        AND itemType = 'mobile'
                `,
                [mobileId, customerId]
            );
        }
        //below: remove only devices purchased with mobile plans 
        for (const cartDeviceId of confirmedCartDeviceIds) {
            await connection.query(
                `
                    DELETE FROM cart_items
                    WHERE id = ? 
                        AND customerId = ? 
                        AND itemType = 'device'
                `, 
                [cartDeviceId, customerId]
            );
        }
        //below: permnently save all successful DB operations 
        await connection.commit(); 
        transactionStarted = false;

        //below: notify frontend that checkout succeeded 
        return res.status(200).json({
            success: true,
            message: "Mobile services were successfully added",
            insertedRows: confirmedMobileIds.length
        });
    } catch (error) {
        //below: undo all transaction changes if any operation fails
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback failed:", rollbackError)
            }
        }
        //below: log the original checkout error
        console.error("Could not confirm mobile services: ", error);

        return res.status(500).json({
            success: false, 
            message: "Could not save mobile services"
        });
    } finally {
        //below: return the dedicated connection to the mySQL pool 
        if (connection) {
            connection.release();
        }
    }
};


const confirmPhoneCart = async (req, res) => {
    
    //below: idemtify currently-logged-in cx 
    const customerId = req.session.userId;

    //below: declare a dedicated DB connection
    let connection; 
    let transactionStarted = false;

    try {
        //below: get one connection from the mySQL pool 
        connection = await db.promise().getConnection(); 

        //below: begin a transaction on this connection 
        await connection.beginTransaction();
        transactionStarted = true;

        //below: retrieve and lock only this cx's devices and mobile plans
        const [cartRows] = await connection.query(
            `
                SELECT 
                    id,
                    itemType,
                    serviceName,
                    servicePrice,
                    itemDetails
                FROM cart_items 
                WHERE customerId = ? 
                    AND itemType IN ('device', 'mobile')
                ORDER BY id ASC
                FOR UPDATE
            `,
            [customerId]
        );
        //below: separate devices from mobile-plans 
        const deviceRows = cartRows.filter(
            (row) => row.itemType === "device"
        );

        const mobileRows = cartRows.filter(
            (row) => row.itemType === "mobile"
        );

        //below: track devices already associated with mobile plans 
        const linkedCartDeviceIds = new Set(); 

        //below: inspect each mobile plans's saved phone aossociation 
        for (const row of mobileRows) {

            const details = typeof row.itemDetails === "string"
                ? JSON.parse(row.itemDetails)
                : (row.itemDetails || {});
            
            //below: identify phones reserved for mobile-plan checkout 
            if (
                details?.phoneSource === "CART_PHONE" && 
                details.cartDeviceId != null
            ) {
                linkedCartDeviceIds.add(Number(details.cartDeviceId));
            }
        }

        //below: retrieve only standalone devices
        const standaloneDevices = deviceRows.filter(
            (row) => !linkedCartDeviceIds.has(Number(row.id))
        );

        //below: handle situations wher eno standalone devices remain
        if (standaloneDevices.length === 0) {
            await connection.commit();
            transactionStarted = false;

            return res.status(200).json({
                success: true, 
                message: "There are no remaining phones to save",
                insertedRows: 0
            });
        }
        //below: track the number of successfully purchased devices 
        let insertedRows = 0; 

        //below: process only this cx's standalone devices 
        for (const phone of standaloneDevices) {

            //below: convert the saved device price into a number 
            const numericPrice = Number(phone.servicePrice);

            //below: validate values against the devices table 
            if (
                typeof phone.serviceName !== "string" || 
                !phone.serviceName.trim() || 
                phone.serviceName.length > 100 || 
                !Number.isFinite(numericPrice) || 
                numericPrice < 0 || 
                numericPrice > 99999999.99 
            ) {
                throw new Error("Invalid device information");
            }
            //below: purchase the device under this cx's Id 
            const [deviceResult] = await connection.query(
                `
                    INSERT INTO devices 
                    (
                        customerId, 
                        deviceName,
                        price
                    )
                    VALUES (?, ?, ?)
                `,
                [
                    customerId,
                    phone.serviceName,
                    numericPrice
                ]
            );
            //below: remove only the successfully purchased device 
            const [deleteResult] = await connection.query(
                `
                    DELETE FROM cart_items
                    WHERE id = ? 
                        AND customerId = ? 
                        AND itemType = 'device'
                `,
                [phone.id, customerId]
            );
            //below: ensure the correct cart row was removed
            if (deleteResult.affectedRows !== 1) {
                throw new Error("Could not remove purchased device from cart");
            }
            //below: update the number of purchased devices
            insertedRows += deviceResult.affectedRows;
        }
        //below: permenantly save all successfull operations 
        await connection.commit();
        transactionStarted = false;

        //below: notify the front end of checkout success
        return res.status(200).json({
            success: true,
            message: "Devices were successfully added",
            insertedRows
        });
        
    } catch (error) {
        //below: undo all transaction changes if an operation fails 
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback failed: ", rollbackError);
            }
        }
        //below: log the original checkout error
        console.error("Could not confirm phone cart:", error);

        //below: notify frontend if checkout fails
        return res.status(500).json({
            success: false, 
            message: "Could not save devices"
        });
    } finally {
        //below: return the dedicated connection to the mySQL pool 
        if(connection) {
            connection.release();
        }
    }

};

/**
 * =========================== FUNCTION =============================
 *     Function: add TV services from cart to DB 
 * =========================== FUNCTION =============================
 */
 const confirmTvServices = async (req, res) => {

    console.log("Confirm TV services route called");

    //nelow: get logged in cx's ID
    const customerId = req.session.userId;
    
    //below: track the DB connection and transaction
    let connection;
    let transactionStarted = false;
    
    try {
        //below: Get a dedicated database connection
        connection = await new Promise((resolve, reject) => {
            db.getConnection((error, conn) => {
                if (error) return reject(error);
                resolve(conn); 
            });
        });
        // below: helper - execute SQL on the same connection
        const query = (sql, values = []) => {
            return new Promise((resolve, reject) => {
                connection.query(sql, values, (error, results) => {
                    if (error) return reject(error);
                    resolve(results);
                });
            });
        };
        //below: start a trasnaction
        await new Promise((resolve, reject) => {
            connection.beginTransaction((error) => {
                if (error) return reject(error);
                resolve();
            });
        });
        transactionStarted = true;

        // retrieve and lock only this customer's TV cart items
        const tvRows = await query(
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
                FOR UPDATE
            `,
            [customerId]
        );
        //below: do not checkout an empty TV cart
        if (tvRows.length === 0) {
            await new Promise((resolve, reject) => {
                connection.rollback((error) => {
                    if (error) return reject(error);
                    resolve();
                });
            });
            transactionStarted = false;
            return res.status(400).json({
                success: false,
                message: "There are no TV services to confirm"
            });
        }
        // below: prepare cx's TV services for purchase
        const values = tvRows.map((item) => [
            customerId, 
            item.serviceName,
            "Tv Service",
            item.serviceCode,
            item.servicePrice
        ]);
        //below: save tv service to purchased table
        const insertResult = await query (
            `
                INSERT INTO tv_service
                (
                    customerId,
                    service_Name,
                    service_Type,
                    service_Code,
                    service_Price
                )
                VALUES ? 
            `,
            [values]
        );
        //below: verify every selected service was inserted.
        if (insertResult.affectedRows !== tvRows.length) {
            throw new Error("TV purchase count mismatch");
        }
        //below: identify exactly which cart rows were purchased. 
        const cartIds = tvRows.map((item) => item.id);
        const placeholders = cartIds.map(() => "?").join(", ");

        //below: delete only the TV cart rows that belong to this cx 
         const deleteResult = await query(
            `
                DELETE FROM cart_items
                WHERE customerId = ? 
                    AND itemType = 'tv'
                    AND id IN (${placeholders})
            `,
            [customerId, ...cartIds]
         );
         //below: ensure all purchased cart rows were removed
         if (deleteResult.affectedRows !== tvRows.length) {
            throw new Error("TV cart deletion count mismatch");
         }
         //below: commit purcahse and cart-removal together
         await new Promise((resolve, reject) => {
            connection.commit((error) => {
                if (error) return reject(error);
                resolve();
            });
         });
         transactionStarted = false;

         return res.status(200).json({
            success: true, 
            message: "TV services were successfully added",
            insertedRows: insertResult.affectedRows
         });
    } catch (error) {
        console.error("Error confirming TV services: ", error);
        //below: undo changes if checkout fails 
        if (connection && transactionStarted) {
                await new Promise((resolve) => {
                    connection.rollback((rollbackError) => {
                        if (rollbackError) {
                            console.error("TV rollback failed: ", rollbackError);
                        }
                        resolve();
                    });
                });
        }
        return res.status(500).json({
            success: false,
            message: "Could not save TV services"
        });

    } finally {
        //below: return connection to the mySQL pool
        if (connection) {
            connection.release();
        }
    }
};

/**
 * =========================== FUNCTION =============================
 *     Function: add internet services from cart to DB 
 *                      the function starts below...
 * =========================== FUNCTION =============================
 */

//below: queue internet checkouts so they don't overlap on our DB connection
let internetCheckOutQueue = Promise.resolve();

const confirmInternetServices = async (req, res) => {
    console.log("Confirm Internet services route called");
    
    //below: identify the cx once authenticated
    const customerId = req.session.userId;

    //below: define the checkout operation
    const confirmCheckOut = async () => {
        //below: track wether a transaction has started
        let connection;
        let transactionStarted = false;
        try {
            //below: being a DB transaction
            connection = await new Promise((resolve, rejct) => {
                db.getConnection((error, pooledConnection) => {
                    if (error) return rejct(error);
                    resolve(pooledConnection);
                });
            });
            //below: start transaction on this specific connection
            await new Promise((resolve, reject) => {
                connection.beginTransaction((error) => {
                    if (error) return reject(error);
                    resolve();
                });
            });
            transactionStarted = true;
            //below: retrieve & lock only this cx's internet cart_items
            const internetRows = await new Promise((resolve, reject) => {
                connection.query(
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
                    FOR UPDATE
                `,
                [customerId],
                (error, rows) => {
                    if (error) return reject(error);
                    resolve(rows);
                }
            );
        });
            //below: stop check-out if cx has no Internet services
            if (internetRows.length === 0) {
                await new Promise((resolve, reject) => {
                    connection.rollback((error) => {
                        if (error) return reject(error);
                        resolve();
                    });
                });
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: "There is no internet services to confirm"
                });
            }
            //below: prepare purchased-services from DB values 
            const values = internetRows.map((service) => {

                //below: read the original service type from itemDetails
                const details = typeof service.itemDetails === "string" 
                ? JSON.parse(service.itemDetails)
                : (service.itemDetails || {});

                //belo: validate information before saving the purchase
                const price = Number(service.servicePrice);

                if (
                    typeof details.serviceType !== "string" || 
                    !details.serviceType.trim() || 
                    typeof service.serviceName !== "string" ||
                    service.serviceName.length > 50 || 
                    typeof service.serviceCode !== "string" ||
                    service.serviceCode.length > 50 || 
                    details.serviceType.length > 50 || 
                    !Number.isFinite(price) || 
                    price < 0 || 
                    price > 999.99
                ) {
                    throw new Error("Invalid Internet service checkout data");
                }
                return [
                    customerId, 
                    service.serviceName, 
                    details.serviceType,
                    service.serviceCode,
                    price
                ];
            });
            //below: insert the cx's confirmed Internet services
            const results = await new Promise((resolve, reject) => {
                connection.query(
                `
                    INSERT INTO internet_service 
                    (
                        customerId, 
                        service_Name,
                        service_Type, 
                        service_Code, 
                        service_Price
                    )
                    VALUES ? 
                `,
                [values],
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );
        });
            //below: remove ONLY the internet cart items confirmed
            const confirmedIds = internetRows.map((service) => service.id);
            if (results.affectedRows !== internetRows.length){
                throw new Error("Internet purchase count mismatch");
            }
            const deleteResult = await new Promise((resolve, reject) => {
                connection.query(
                `
                    DELETE FROM cart_items
                    WHERE customerId = ? 
                        AND itemType = 'internet'
                        AND id IN (?)
                `,
                [customerId, confirmedIds],
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );
        });
        //below: verify that every internet purchase cart item was deleted
        if (deleteResult.affectedRows !== internetRows.length){
                throw new Error("Internet cart deletion count mismatch");
            }
            //below: permanently save both purchase & cart removal
            await new Promise((resolve, reject) => {
                connection.commit((error) => {
                    if (error) return reject(error);
                    resolve();
                });
            });
            transactionStarted = false;
            //below: what to send to frontend 
            return res.status(200).json({
                success: true,
                message: "Internet services were successfully added",
                insertedRows: results.affectedRows
            });
        } catch (error) {
            console.error("Error confirming Internet services: ", error);
            //below: undo DB changes if checkout fails
            if (connection && transactionStarted) {
                try {
                    await new Promise((resolve, reject) => {
                        connection.rollback((rollbackError) => {
                            if (rollbackError) return reject(rollbackError);
                            resolve();
                        });
                    });
                } catch (rollbackError) {
                    console.error("Internet checkout rollback failed: ", rollbackError);
                } 
            }
            return res.status(500).json({
                success: false,
                message: "Could not save Internet services"
            });
        } finally {
            // below: always return borrowed connection back to pool
            if (connection) {
                connection.release();
            }
        }
    };
    //below: wait for previoius Internet checkout to finish
    const currentCheckOut = internetCheckOutQueue.then(confirmCheckOut);

    //below: keep queue usable even if checkout fails
    internetCheckOutQueue = currentCheckOut.catch((error) => {
        console.error("Internet checkout queue error:", error);
    });

    await currentCheckOut;

};

/**
 * -----------------------------------------------------------------
 * below: exporting all created functions
 * -----------------------------------------------------------------
 */
module.exports = {
    confirmCartServices,
    confirmMobileServices,
    confirmPhoneCart,
    confirmTvServices,
    confirmInternetServices
};

