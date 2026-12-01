// Task Description: 
//          connecting node to the sql DB 
//           called KN_Telecom_DB

const mysql = require('mysql2');

// below: creating connection to the DB
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

//============================= testing MySQL connection pool ===================
// below: requestion connection from pool to verify that backend can successfully
//        connect to the MySQL DB
db.getConnection((err, connection) => {
    if(err){
        console.error("Database connection failed: ", err);
        return;
    }
    console.log("Connected to MySQL with connection pool");
    
    //below: release connection back into pool so that other requests can reuse it
    connection.release();
    
});

module.exports = db; 