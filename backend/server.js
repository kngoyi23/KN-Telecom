// Task Explanation:

// below: load .env variables
require('dotenv').config();    

// below: import express ( = toolkit that helps create web browser)
const express = require('express');
// below: iport cors (it allows frontend and backend to communicate)
const cors = require('cors');

// now "app" = backend

//below: this line of code enables us to use sessions
const session = require("express-session");

// below: the ACTUAL creation of the web server, the actual server object
const app = express(); // <-- actual server-object 

// below: import whatever is at the folder-path 'routes/customerRoutes' 
const customerRoutes = require('./routes/customerRoutes');

// below: import authentication router from authRoutes.js 
const authRoutes = require("./routes/authRoutes");

//below: import the cart router from cartRoutes.js 
const cartRoutes = require("./routes/cartRoutes");

//below: import the checkout router from checkoutRoutes.js
const checkoutRoutes = require("./routes/checkoutRoutes");

//below: import service router from serviceRoutes.js
const serviceRoutes = require("./routes/serviceRoutes");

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
        secret: process.env.SESSION_SECRET,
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

//below: register the authentication router with the Express server
//       so incoming requests can be handled by the routes 
//       in authRoutes.js
app.use("/", authRoutes);

//below: register cartRouter with express server using "/" 
//          to preserve the existing frontend API URLs 
app.use("/", cartRoutes);

//below: register the checkout router while preserving existing API URLs
app.use("/", checkoutRoutes);

//below: register the service router
app.use("/", serviceRoutes);

app.get('/', (req, res) => { // whenever someone visits the page run this function
    res.send("KN Telecom backend running!");
});

//below: port lives on 5053
app.listen(5053, () => { // listening to incoming requests on port 5053 
    console.log("Server running on port 5053");
}); 

// server API address is:
// http://localhost:5053 <-- this is what to fetch()
