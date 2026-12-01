/**
 * Description: 
 *      This file makes the existing SQL query helper reusable across 
 *      multiple controllers. 
 * 
 */

//below: import the existing MySQL connection pool 
const db = require("../db");

// below: execute a SQL query and return a Promise so we can use
//          async/await when communicating with mySQL 
const runQuery = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        //below: execute the SQL query with its parameter values
        db.query(sql, values, (error, results) => {
            //below: reject the Promise if the SQL query fails
            if (error) {
                return reject(error);
            }
            //below: return the results if the query succeeds
            resolve(results);
        });
    });
};

//below: export the function so other files can use it
module.exports = runQuery;