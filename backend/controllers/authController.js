/**
 * Task Explanation: 
 *      Controller responsible for customer authentication
 *      and retrieving logged-in cx information
 */

const db = require("../db");
const bcrypt = require("bcrypt");

// ==================== ROUTE-below: login =========================//

const login = (req, res) => {
    console.log("Login route was called");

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
    db.query(sql_username, [username], async (error, results) => {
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
            try {
                const passwordMatches = await bcrypt.compare(
                password, user.password
            );
            if (passwordMatches) {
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
            else {
                console.log("Incorrect Password!");
                return res.status(401).json({
                    success: false,
                    message: "Invalid username or password"
                });
            }
            } catch (error) {
                console.error("Password verification failed:", error);
                return res.status(500).json({
                    success: false,
                    message: "Could not verify credentials"
                });
            }
        }
        
        // below:
        // should return to us an array containing all user info
        // array called results
        // if results is empty then no such user exists in table
        console.log("Database results", results);
    
    });

};

//================== ROUTE-below: user_login ======================//

const getLoggedInUser = (req, res) => {

    console.log("Session user ID received:", req.session?.userId);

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
};

//=============== below: export authentication controller functions

module.exports = {
    login,
    getLoggedInUser
};