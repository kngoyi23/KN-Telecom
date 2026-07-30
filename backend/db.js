// Task Description: 
//          connecting node to the sql DB 
//           called KN_Telecom_DB

const mysql = require('mysql2');

// below: creating connection to the DB
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "MyNewDatabasePassword123!",
    database: "KN_Telecom_DB"
});

// testing the connection 
db.connect((err) => {
    if(err){
        console.log("Connection failed: ", err);
        return;
    }
    console.log("Connected to MySQL!");
});

module.exports = db; 