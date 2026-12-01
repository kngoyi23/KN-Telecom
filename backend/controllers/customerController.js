// customerController.js

// Task Explanation:
//                  creating the API (customerController) that will be the
//                  Controller (MVC).

//  db.query() --> to execute SQL statements, we already connected the db

const db = require("../db");
const bcrypt = require("bcrypt"); // to cover up passowrds chars

//******** FUNCTION-below: get retrieving all customers
const getAllCustomers = (req, res) => {
  // function to get all customers
  const sql = "SELECT * FROM customers"; // for the sql query
  // below: content of sql will be placed in results
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    res.json(results);
  });
};

//******** FUNCTION-below: creating a customer, updates the table
const createCustomer = async (req, res) => {
  const {
    email,
    username,
    password,
    first_name,
    last_name,
    date_of_birth,
    phone_number,
  } = req.body; // req.body gets whatever came from fetch() in frontend

  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({
      account_created: false,
      message: "A password is required",
    });
  }

  try {
    // below: hashed password
    const hashedPassword = await bcrypt.hash(password, 12);

    // below: create customer in SQL
    const sql = `
                    INSERT INTO customerCreationInfo 
                    (
                        email,
                        username, 
                        password, 
                        first_name,
                        last_name,
                        date_of_birth,
                        phone_number
                    )
                    
                    VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
    
    // below: execution of the above query
    db.query(
      sql,
      [
        email,
        username,
        hashedPassword,
        first_name,
        last_name,
        date_of_birth,
        phone_number,
      ],
      (err, result) => {
        if (err) {
          console.error("Database error: ", err.code);
          return res.status(500).json({
            message: "Database error",
          });
        }
        return res.json({
          account_created: true,
          message: "Customer Created",
          customer_id: result.insertId,
        });
      },
    );
  } catch (error) {
    console.error("Password hasing failed");
    return res.status(500).json({
      account_created: false,
      message: "Unable to create account",
    });
  }
  };


const validateCreation = (req, res) => {
  const { email, username, phone_number } = req.body;

  const check_username =
    "SELECT * FROM customerCreationInfo WHERE username = ?";
  const check_email = "SELECT * FROM customerCreationInfo WHERE email = ?";
  const check_phone_number =
    "SELECT * FROM customerCreationInfo WHERE phone_number = ?";

  let username_exists = false;
  let email_exists = false;
  let phone_number_exists = false;

  const none = 0;

  //***** FCUNTION-below: to make sure user doesn't already exist ===========
  db.query(check_username, [username], (err, results) => {
    if (err) {
      return res.json({
        account_created: false,
        error: "error_username",
      });
    }
    if (results.length > none) {
      username_exists = true; //account exists already
    }

    db.query(check_email, [email], (err, results) => {
      if (err) {
        return res.json({
          account_created: false,
          error: "error_email",
        });
      }
      if (results.length > none) {
        email_exists = true;
      }

      db.query(check_phone_number, [phone_number], (err, results) => {
        if (err) {
          return res.json({
            account_created: false,
            error: "error_phone",
          });
        }
        if (results.length > none) {
          phone_number_exists = true;
        }

        if (
          username_exists === false &&
          email_exists === false &&
          phone_number_exists === false
        ) {
            return createCustomer(req, res);
        }
        else {
            return res.json({
                account_created: false, 
                username: username_exists,
                email: email_exists,
                phone_number: phone_number_exists
            });
        }
      });
    });
  });
};


//******** FUNCTION-below: testing insertion
const serverTest = () => {
  console.log("server is running...");
};

serverTest(); // calling this function from server...

//******** below: exporting all the created functions
module.exports = {
  getAllCustomers,
  createCustomer,
  validateCreation,
};
