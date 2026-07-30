// Task Explanation:
//          

// below: import express ( = toolkit that helps create web browser)
const express = require('express');
// below: iport cors (it allows frontend and backend to communicate)
const cors = require('cors');
// below: ./db = go to current folder and load db.js whcih has the MySQLConnection
//              and import db.js into this file
const db = require('./db')

// now "app" = backend

//below: this line of code enables us to use sessions
const session = require("express-session");

// below: the ACTUAL creation of the web server, the actual server object
const app = express(); // <-- actual server-object 

// below: import whatever is at the folder-path 'routes/customerRoutes' 
const customerRoutes = require('./routes/customerRoutes');

// cors allows requests from the backend, this is ran for every request
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true 
    })
);

// below: it helps convert icnoming JSON into JS object  
app.use(express.json()); 

//below: to be able to use sessions to save userInfo
app.use(
    session({
        secret: "kn-telecom-secret-key",
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false,
            httpOnly: true,
            sameSite: "lax"
        }
    })
);

// below: whenever someone visits '/customers' then customerRoutes will handle it
app.use('/customers', customerRoutes);

app.get('/', (req, res) => { // whenever someone visits the page run this function
    res.send("KN Telecom backend running!");
});

app.post("/login", (req, res) => {
    console.log("Login route was called");
    console.log(req.body); //what we get back from fetch() in frontend

//below: getting & matching values obtained from fetch() in frontend
    const { username, password } = req.body; 

    let userExists = false;
    let no_account = 0; 

//below: creation of query to make sure that the username exists
    const sql_username = `
        SELECT * 
        FROM customerCreationInfo
        WHERE username = ?
    `;

//below: execution of query above
    db.query(sql_username, [username], (error, results) => {
        if(error){
            console.log("Database error:",error);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }
        //below: no account found
        if(results.length === no_account){
            userExists = false;
            console.log("Username does not exist");
            
            return res.status(401).json({
                success:false,
                message: "Invalid username or password"
            });
        }
        //below: account found
        else {userExists = true;}
        const user = results[0];
        if(userExists){
            if(user.password !== password){
                console.log("Incorrect Password!");
                return res.status(401).json({
                    success: false,
                    message: "Invalid username or password"
                });
            }
            else {
                console.log("Correct password!");
                console.log("Login successful!");
                //saving user-id below as session if login successful
                req.session.userId = user.id;
                console.log("Session user ID saved: ", req.session.userId);

                return res.status(200).json({//will send to frontend as data
                    success: true,
                    message: "Login successful",
                    customer: {
                        id: user.id, 
                        username: user.username
                    }
                });
            }
        }
        
        // below:
        // should return to us an array containing all user info
        // array called results
        // if results is empty then no such user exists in table
        console.log("Database results", results);
    
    });

});

//**** below: to display user info on user_HomePage

app.get("/user_login", (req, res) => {

    console.log("Session user ID received:", req.session?.userId);

    if(!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

    const sql = `
        SELECT id, username, first_name, last_name
        FROM customerCreationInfo 
        WHERE id = ?
    `;

    db.query(sql, [req.session.userId], (error, results) => {
        if(error) {
            console.error("Database error: ", error);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }
        if(results.length === 0){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        console.log("User information retrieved:", results[0]);
        return res.status(200).json(results[0]);
    });
});

// ========= ARRAYS below: ===================================

const comp_services = []; // array that will store comp servics
const global_service = []; // array that will store global services 
const phoneCart = []; // to add any purchased devices
const mobile_services = []; // array that stores mobile services
const tv_services = []; // array that stores tv services 
const internet_services = []; // array that stores internet services

//================= Function: to add services to backend ============================//
app.post("/serviceToAdd", (req, res) => {

    console.log("================");
    console.log("Service-to-add Route called");
    console.log("Requested body:", req.body);
    console.log("================");

    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

     const { 
        serviceName, 
        serviceType, 
        serviceCode, 
        servicePrice 
    } = req.body;

    console.log("TYPE DEBUG:");
    console.log("serviceType =", JSON.stringify(serviceType));
    console.log("typeof =", typeof serviceType);

    if(
        !serviceCode ||
        !serviceName ||
        !serviceType ||
        servicePrice == null
    ){
        return res.status(400).json({
            success: false,
            message: "Missing service information" 
        });
    }

     const normalizedType = String(serviceType).trim().toLowerCase();

     console.log("normalizedTye=", JSON.stringify(normalizedType));

      const newService = {
        serviceName, 
        serviceType, 
        serviceCode, 
        servicePrice: Number(servicePrice)
     };

     console.log(
        "computer match =", normalizedType === "computer service"
     );
     console.log(
        "global match =", normalizedType === "global service"
     );

     let destinationArray;
     let destinationName;

     if (normalizedType.includes("computer")){
        destinationArray = comp_services;
        destinationName = "computer";
     } else if (normalizedType.includes("global")) {
        destinationArray = global_service;
        destinationName = "global"
     } else {
        return res.status(400).json({
            success: false,
            message: `Unknown service type: ${serviceType}`
        });
     }

     const alreadyExists = destinationArray.some(
        (service) => service.serviceCode === serviceCode);
    
    if (alreadyExists) {
        return res.status(409).json({
            success: false,
            message: "This device service is already in your cart"
        });
    }

    destinationArray.push(newService);
    console.log("Service successfully added");
    console.log("Computer services");
    console.table(comp_services);

    console.log("Global services");
    console.table(global_service);

    return res.status(201).json({
        success: true,
        message: "Service added to cart",
        destination: destinationName,
        service: newService,
        services: [
            ...comp_services,
            ...global_service
        ]
    });

});

//================= Function: to add services to Cart (frontend) ============================//
app.get("/cartServices", (req, res) => {
    console.log("Cart services requested");

    console.log("Computer Services");
    console.table(comp_services);

    console.log("Global Services");
    console.table(global_service);

    if(!req.session.userId){
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

    const services = [
        ...comp_services,
        ...global_service
    ];

    console.log("All cart services");
    console.table(services);

    return res.status(200).json({
        success: true,
        services
    });
});


//================= Function: to add services to db ============================//
app.post("/confirmCartServices", (req, res) => {
    console.log("Confirm cart services route called");
    if (!req.session.userId) {
        return res.status(401).json({
            success: false, 
            message: "User is not logged in"
        });
    }

    if( 
        comp_services.length === 0 && 
        global_service.length === 0 &&
        mobile_services.length === 0 
    ){
        return res.status(400).json({
            success: false, 
            message: "The cart is empty"
        });
    }

    const customerId = req.session.userId; 

    const comp_values = comp_services.map((service) => [
        customerId,
        service.serviceName,
        service.serviceType,
        service.serviceCode,
        service.servicePrice
    ]);

    const global_values = global_service.map((service) => [
        customerId,
        service.serviceName,
        service.serviceType,
        service.serviceCode,
        service.servicePrice
    ]);

    const comp_sql = 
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
        `;
    
        const global_sql = 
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
            `;
    
    const insertCompServices = (callback) => {
        if (comp_values.length === 0) {
            callback(null, 0);
            return;
        }

        db.query( //inserting comp_service in DB
            comp_sql,
            [comp_values],
            (error, results) => {
                if(error) {
                    callback(error);
                    return;
                }
                callback(null, results.affectedRows);
            }
        );
    };

    const insertGlobalServices = (callback) => {
        if(global_values.length === 0) {
            callback(null, 0);
            return;
        }

        db.query(
            global_sql,
            [global_values],
            (error, results) => {
                if(error) {
                    callback(error);
                    return;
                }

                callback(null, results.affectedRows);
            }
        );
    };

    insertCompServices((compError, insertedCompServices) => {
        if(compError){
            console.error("Error inserting computer services;",
                compError
            );

            return res.status(500).json({
                success: false,
                message: "Could not save computer services"
            });
        }
        insertGlobalServices(
            (globalError, insertedGlobalServices) => {
                if(globalError){
                    console.error(
                        "Error inserting global services:",
                        globalError
                    );
                    return res.status(500).json({
                        success: false,
                        message: "Coould not save global services"
                    });
                }

                comp_services.length = 0; // services removed from temporary array
                global_service.length = 0; // services removed from temporary array

                return res.status(200).json({
                    success: true,
                    message: "Services were successfully added",
                    insertCompServices,
                    insertGlobalServices
                });
            }
        )
    }
    

);

});

//================= Function: retrieve ALL SERVICES from db and send to frontend ============================//
app.get("/getAllServices", async (req, res) => {
    console.log("Frontend called for all services");
    if(!req.session.userId){ // checking user's login 
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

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

});

//============== Function: add mobile services from cart to DB =============================//
app.post("/confirmMobileServices", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

    const customerId = req.session.userId;

    const userMobileServices = mobile_services.filter(
        (service) => 
            Number(service.customerId ?? customerId) === Number(customerId)
    );

    if (mobile_services.length === 0) {
        return res.status(400).json({
            success: false,
            message: "There are no mobile services to confirm",
        });
    }

    const query = (sql, values = []) => new Promise((resolve, reject) => {
            db.query(sql, values, (error, results) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(results);
            });
        });
    
    try {
        await query("START TRANSACTION");

        const confirmationCartDeviceIds = [];

        for (const service of mobile_services) {

            let finalDeviceId = null;

            if(service.phoneSource === "KN_PHONE"){
                finalDeviceId = Number(service.deviceId);
            }

            if(service.phoneSource === "CART_PHONE") {
                const cartPhone = phoneCart.find(
                    (phone) => 
                        phone.cartDeviceId === service.cartDeviceId && 
                        Number(phone.customerId) === Number(customerId)
                );

                if (!cartPhone) {
                    throw new Error(
                        `Cart phone not found: ${service.cartDeviceId}`
                    );
                }

                const deviceResult = await query(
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
                    cartPhone.deviceName,
                    cartPhone.price,
                ]
            );

            finalDeviceId = deviceResult.insertId;
            confirmationCartDeviceIds.push(cartPhone.cartDeviceId);

            }

            const mobileResult = await query(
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
                    service.serviceType,
                    service.serviceCode,
                    service.servicePrice,
                ]
            );

            const mobilePlanId = mobileResult.insertId;

            await query(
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
                service.phoneSource,
            ]
        );

        }

        await query("COMMIT");

        //remove confirmed CART_POHONE devices from the temporary phone-cart
        for (let index = phoneCart.length -1; index >= 0; index--) {
            const phone = phoneCart[index];

            if (
                Number(phone.customerId) === Number(customerId) && 
                confirmationCartDeviceIds.includes(phone.cartDeviceId)
            ) {
                phoneCart.splice(index, 1);
            }
        }

        const insertedRows = mobile_services.length;
        mobile_services.length = 0; 

        return res.status(200).json({
            success: true, 
            message: "Mobile services were successfully added",
            insertedRows,
        });

    } catch (error) {
        await query("ROLLBACK");
        console.error("Could not confirm mobile services:", error);

        return res.status(500).json({
            success: false,
            message: "Could not save mobile services",
        });
    }
});
    
//================= Function: add device to Cart (temporarily) ============================//
app.post("/phoneCart", (req, res) => {

    if (!req.session.userId ){
        return res.status(401).json({
            success: false,
            message: "User is not logged in",
        });
    }

    const {deviceName, price} = req.body
    
    console.log("Device name:", deviceName);
    console.log("Device price:", price);

    if(!deviceName || price === undefined){
        return res.status(400).json({
            message: "Device name and price are required",
        });
    }

    const device = {
        cartDeviceId: `cart-phone-${Date.now()}-${Math.random()
            .toString(36).slice(2, 8)
        }`,
        customerId: req.session.userId,
        deviceName,
        price: Number(price),
    };

    phoneCart.push(device);
    console.log("Updated phone cart:")
    console.table(phoneCart);

    res.status(201).json({
        success: true,
        message: "Device added to cart",
        device,
        phoneCart,
    });

});

//================= Function: send device cart back to front ============================//
app.get("/phoneCart", (req, res) => { // returning phone cart 
    if(!req.session.userId){
        return res.status(401).json({
            success: false,
            message: "User is not logged in",
        });
    }
    
    const customerId = req.session.userId;

    const userCartPhones = phoneCart.filter(
        (phone) => Number(phone.customerId) === Number(customerId)
    );

    return res.status(200).json({
        success: true, 
        phoneCart: userCartPhones,
    });
});

//=============== Function: route for phone-plan popup ================================//
app.get("/availableCartPhones", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in",
        });
    }

    const customerId = req.session.userId;

    const usedCartDeviceIds = mobile_services.filter(
        (service) => service.phoneSource === "CART_PHONE" && 
        service.cartDeviceId).map((service) => service.cartDeviceId);
    
    const availableCartPhones = phoneCart.filter(
        (phone) => Number(phone.customerId) === Number(customerId) && 
        !usedCartDeviceIds.includes(phone.cartDeviceId)
    );

    return res.status(200).json({
        success: true, 
        phoneCart: availableCartPhones,
    });
});
//================= Function: add TV service to cart-array ============================//
app.post("/addTvServiceToCart", (req, res) => {

    console.log("Add TV service route called!");
    console.log("Request body:", req.body);

    if(!req.session.userId){
        return res.status(401).json({
            success: false, 
            message: "User is not logged in"
        });
    }

    const {
        serviceName,
        serviceType,
        serviceCode,
        servicePrice
    } = req.body;

    console.log("Service Name:", serviceName);
    console.log("Service Type:", serviceType);
    console.log("Service Code:", serviceCode);
    console.log("Service Price:", servicePrice);

    if(
        serviceName === undefined || serviceType === undefined ||
        serviceCode === undefined || servicePrice === null
    ){
        return res.status(400).json({
            message: "a service infromation is required"
        });
    }

    const alreadyExistsTv = tv_services.some(
        (service) => service.serviceCode === serviceCode);
    
        if(alreadyExistsTv){
            return res.status(409).json({
                success: false, 
                message: "This TV service is already in your Cart"
            });
        }

    const tv_service = {
        serviceName, 
        serviceType, 
        serviceCode, 
        servicePrice: Number(servicePrice)
    };

    tv_services.push(tv_service);
    console.log("TV service successfully added");
    console.table(tv_services);

    res.status(201).json({
        message: "TV service added",
        tv_services
    });
});

//================= Function: add TV service to cart-array ============================//
app.post("/addInternetServiceToCartArray", (req, res) => {

    console.log("Add Internet service route called!");
    console.log("Request body:", req.body);

    if(!req.session.userId){
        return res.status(401).json({
            success: false, 
            message: "User is not logged in"
        });
    }
    const {
        serviceName, 
        serviceType, 
        serviceCode,
        servicePrice
    } = req.body;

    console.log("service Name:", serviceName);
    console.log("Service Type:", serviceType);
    console.log("Service Code:", serviceCode);
    console.log("Service Price:", servicePrice);

    if(
        serviceName === undefined || serviceType === undefined ||
        serviceCode === undefined || servicePrice === null
    ){
        return res.status(400).json({
            message: "a service information is required"
        });
    }

    const alreadyExistsInternet = internet_services.some(
        (service) => service.serviceCode === serviceCode);

        if(alreadyExistsInternet){
            return res.status(409).json({
                success: false, 
                message: "This Internet service is already in your cart"
            });
        }
    
    const internet_service = {
        serviceName,
        serviceType,
        serviceCode,
        servicePrice: Number(servicePrice)
    };

    internet_services.push(internet_service);
    console.log("Internet service successfully added");
    console.table(internet_services);

    res.status(201).json({
        message: "Internet service added",
        internet_services
    });

});

//================= Function: send TV services to MyCart ============================//
app.get("/tvServicesToCart", (req, res) => {
    console.log("TV services requested");
    console.table(tv_services);

    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }
    return res.status(200).json({
        success: true,
        tvServices: tv_services
    });
});

//================= Function: send intenernet services to MyCart ============================//
app.get("/internetServices_SentTo_MyCart", (req, res) => {
    
    console.log("Internet service requested");
    console.table(internet_services);

    if(!req.session.userId){
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }
    return res.status(200).json({
        success: true, 
        internetServices: internet_services
    });
});

//================= Function: send device cart back to front ============================//
app.post("/addMobilityService",
    (req, res) => {

    if(!req.session.userId){
        return res.status(401).json({
            success: false,
            message: "User is not logged in",
        });
    }

        const {
                serviceName, 
                serviceType, 
                serviceCode, 
                servicePrice,
                phoneSource,
                deviceId,
                cartDeviceId,
            } = req.body;

        console.log("Service Name:", serviceName);
        console.log("Device type:", serviceType);
        console.log("Service code:", serviceCode);
        console.log("Service price:", servicePrice);

        if (
            serviceName === undefined || 
            serviceType === undefined ||
            serviceCode === undefined || 
            servicePrice == null ||
            !phoneSource

        ) {
            return res.status(400).json({
                success: false,
                message: "a mobile-service is information is required"
            });
        }

        if (!["OWN_PHONE", "KN_PHONE", "CART_PHONE"].includes(phoneSource)) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone source",
            });
        }

        if (phoneSource === "KN_PHONE" && !deviceId) {
            return res.status(400).json({
                success: false,
                message: "Please select an existing KN phone"
            });
        }
        
        if (phoneSource === "CART_PHONE" && !cartDeviceId) {
            return res.status(400).json({
                success: false,
                message: "Please select a phone from your cart",
            });
        }

        if(phoneSource === "KN_PHONE") {
            const phoneAlreadyUsed = mobile_services.some(
                (service) => service.phoneSource === "KN_PHONE" && 
                Number(service.deviceId) === Number(deviceId)
            );

            if (phoneAlreadyUsed) {
                return res.status(409).json({
                    success: false, 
                    message: "This existing phone already has a plan in your cart",
                });
            }
        }

        if (phoneSource === "CART_PHONE") {
            const selectedCatPhone = phoneCart.find(
                (phone) => phone.cartDeviceId === cartDeviceId && 
                Number(phone.customerId) === Number(req.session.userId)
            );
            if (!selectedCatPhone) {
                return res.status(404).json({
                    success: false, 
                    message: "The selected cart phone was not found",
                });
            }

            const cartPhoneAlreadyUsed = mobile_services.some(
                (service) => 
                    service.phoneSource === "CART_PHONE" && 
                    service.cartDeviceId === cartDeviceId
            );

            if (cartPhoneAlreadyUsed) {
                return res.status(409).json({
                    success: false,
                    message: "This cart phone already has a mobile plan",
                });
            }
        }
        const mobile_service = {
            serviceName, 
            serviceType, 
            serviceCode, 
            servicePrice: Number(servicePrice),
            phoneSource, 

            deviceId: 
                phoneSource === "KN_PHONE" 
                ? Number(deviceId) 
                : null,
            
            cartDeviceId:
                phoneSource === "CART_PHONE"
                ? cartDeviceId 
                : null,
        };

        //
        const mobilePlanAlreadyExists = mobile_services.some((service) => {
            const samePlan = service.serviceCode === serviceCode;

            if (!samePlan) {
                return false;
            }
            
            if (phoneSource === "KN_PHONE") {
                return (
                    service.phoneSource === "KN_PHONE" && 
                    Number(service.deviceId) === Number(deviceId)
                );
            }

            if (phoneSource === "CART_PHONE") {
                return (
                    service.phoneSource === "CART_PHONE" &&
                    service.cartDeviceId === cartDeviceId
                );
            }

            if (phoneSource === "OWN_PHONE") {
                return service.phoneSource === "OWN_PHONE";
            }

            return false;
        });

        if (mobilePlanAlreadyExists) {
            return res.status(409).json({
                success: false,
                message: "This mobile plan is already in your cart"
            });
        }

        mobile_services.push(mobile_service);
        console.log(mobile_services);

        res.status(201).json({
            success: true,
            message: "mobility service(s) added",
            mobile_service,
            mobile_services,
        });

});

//================= Function: send device cart back to front ============================//
app.get("/phoneServices", (req, res) => {
    console.log("Phone services requested");
    console.table(mobile_services);

    return res.status(200).json({
        phoneServices: mobile_services
    });
});

//================= Function: send device cart back to front ============================//
app.post("/confirmPhoneCart", (req, res) => {
    
    if(!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }

    const customerId = req.session.userId;

    const values = phoneCart.map((phone) => [
        customerId,
        phone.deviceName,
        Number(phone.price)
    ]);

    //prevent SQL from recieving "VALUES" with no rows
    if (values.length === 0) {
        return res.status(200).json({
            success: true, 
            message: "There are no remaining phones to save",
            insertedRows: 0
        });
    }

    const sql = 
    `
        INSERT INTO devices
        (
            customerId, 
            deviceName,
            price
        )
        VALUES ?
    `;

    db.query(sql, [values], (error, results) => {
        if(error){
            console.error("Error inserting devices:", error);
            return res.status(500).json({
                success: false, 
                message: "Could not save devices"
            });
        }

        const insertedRows = results.affectedRows;
        phoneCart.length = 0; 
        return res.status(200).json({
            success: true,
            message: "Device were successfully added",
            insertedRows
        });
    });

});

//================= Function: add TV services from cart to DB ============================//
app.post("/confirmTvServices", (req, res) => {

    console.log("Confirm TV services route called");
    
    if(!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in"
        });
    }
    
    if(tv_services.length === 0){
        return res.status(400).json({
            success: false, 
            message: "There are no TV services to confirm"
        });
    }

    const customerId = req.session.userId;
    const values = tv_services.map((service) => [
        customerId, 
        service.serviceName,
        service.serviceType,
        service.serviceCode, 
        service.servicePrice
    ]);

    const sql = 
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

    `;

    db.query(sql, [values], (error, results) => {
        if(error){
            console.error("Error inserting TV services:", error);
            return res.status(500).json({
                success: false,
                message: "Could not save TV services"
            });
        }
        const insertedRows = results.affectedRows;
        tv_services.length = 0; 

        return res.status(200).json({
            success: true,
            message: "TV services were successfully added",
            insertedRows
        });
    });
});

//================= Function: add internet services from cart to DB ============================//
app.post("/confirmInternetServices", (req, res) => {
    console.log("Confirm internet services route called");

    if(!req.session.userId){
        return res.status(401).json({
            success: false,
            message: "User not logged in"
        });
    }
    
    if(internet_services.length === 0){
        return res.status(400).json({
            success: false,
            message: "There are no internet services to confirm"
        });
    }

    const customerId = req.session.userId;
    const values = internet_services.map((service) => [
        customerId, 
        service.serviceName, 
        service.serviceType,
        service.serviceCode,
        service.servicePrice
    ]);

    const sql = 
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
    `;

    db.query(sql, [values], (error, results) => {
        if(error){
            console.error("Error inserting TV services:", error);
            return res.status(500).json({
                success: false, 
                message: "Could not save Internet services"
            });
        }
        const insertedRows = results.affectedRows;
        internet_services.length = 0; 

        return res.status(200).json({
            success: true, 
            message: "Internet services were successfully added",
            insertedRows
        });
    });
});

//================================ Remove item from cart =========================
app.post("/removeItemFromCart", (req, res) => {
    
    const { serviceType, serviceName } = req.body;

    if (!serviceType || !serviceName){
        return res.status(400).json({
            success: false, 
            message: "serviceType and serviceName are required"
        });
    }
    let selectedArray; 

    const type = serviceType.toLowerCase(); 
    
    if (type.includes("computer")){
        selectedArray = comp_services;
    }
    else if (type.includes("global")){
        selectedArray = global_service;
    }
    else if (type.includes("device")){
        selectedArray = phoneCart;
    }
    else if (type.includes("mobile")){
        selectedArray = mobile_services;
    }
    else if (type.includes("tv")){
        selectedArray = tv_services;
    }
    else if (type.includes("internet")){
        selectedArray = internet_services;
    }
    else {
        return res.status(400).json({
            success: false,
            message: "Unknown service type"
        });
    }
    const index = selectedArray.findIndex(item => {
        if(type.includes("device")){
            return item.deviceName === serviceName;
        }
        return item.serviceName === serviceName;
    });
    if(index === -1){
        return res.status(404).json({
            success: false, 
            message: "Item not found"
        });
    }
    selectedArray.splice(index, 1);
    console.log("Item removed!");
    console.table(selectedArray);

    return res.status(200).json({
        success: true, 
        message: "Item removed from cart"
    });
});

//================================ Remove service from DB =========================
app.delete("/removeService", async (req, res) => {
    console.log("Remove service route called");
    console.log("Request body:", req.body);

    if (!req.session.userId) {
        return res.status(401).json({
            success: false, 
            message: "User is not logged in"
        });
    }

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

});

//================================ Function: show the user's current devices =========================
app.get("/userDevices", (req, res) => {
    if(!req.session.userId){
        return res.status(401).json({
            success: false, 
            message: "User is not logged in",
        });
    }

    const customerId = req.session.userId;

    const sql = 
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
        `;
    
    db.query(sql, [customerId], (error, results) => {
        if(error) {
            console.error("Could not retrieve user devices:", error);
            return res.status(500).json({
                success: false, 
                message: "Could not retrieve user devices", 
            });
        }

        const cartDeviceIds = mobile_services.filter(
            (service) => service.phoneSource === "KN_PHONE" && 
            service.deviceId !== null
            ).map((service) => Number(service.deviceId));
        
        const availableDevices = results.filter(
            (device) => !cartDeviceIds.includes(Number(device.id))
        );

        console.log("User devices: ");
        console.table(results);

        return res.status(200).json({
            success: true,
            devices: availableDevices,
        });
    });

});

//================================ Function: show the user's current devices =========================
app.get("/getCartCount", (req, res) => {
    if (!req.session) {
        return res.status(401).json({
            success: false, 
            message: "User is not logged in",
        });
    }
    const customerId = req.session.userId;

    //only phones that belong to the logged in user
    const userPhones = phoneCart.filter(
        (phone) => Number(phone.customerId) === Number(customerId)
    );

    const totalCartItems = 
        comp_services.length + 
        global_service.length + 
        userPhones.length + 
        mobile_services.length + 
        tv_services.length + 
        internet_services.length;
    
    return res.status(200).json({
        success: true,
        cartCount: totalCartItems,
    });
});

//================================ Function: rerieve reg services details =========================
app.get("/servicesDetails", (req, res) => {
    console.log("Services details route called");

    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "User is not logged in",
        });
    }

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

});

//==================== Function: rerieve device and mobile-plan details =========================
app.get("/devicePlanDetails", (req, res) => {
    
    console.log("Device-plan details route called");

    if (!req.session.userId) {
        return res.status(401).json({
            success: false, 
            message: "User is not logged in",
        });
    }
    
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
});

//below: port lives on 5053
app.listen(5053, () => { // listening to incoming requests on port 5053 
    console.log("Server running on port 5053");
}); 

// server API address is:
// http://localhost:5053 <-- this is what to fetch()
