// Task Explanation:
//                  this is the page that will create 
//                  the new user's account.

import "./AccountCreationPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import phone_border_img from "../images/phone_border_IMG.png"

function AccountCreationPage(){

    const navigate = useNavigate(); // to switch pages
    
    const validationCreation = async () => {
       console.log("Button clicked");
       console.log(customerInfo);

       try {
             const response = await fetch("http://localhost:5053/customers/validateCreation", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            // below: through body we're getting all data from backend (customerController.js)
            body: JSON.stringify(customerInfo),
        });

        //below: waiting for a response from backend function called above
        //          response is to be stored in "data" below... 
        const data = await response.json();

        if(data.account_created === true){
            navigate("/Confirmation_AccountCreation");
        }
        else {
            navigate("/Non_Confirmation_AccountCreation", {
                state:{
                    username_exists: data.username,
                    email_exists: data.email,
                    phone_number_exists: data.phone_number,
                }
            });
        }
       } catch (error) {
        console.log("Fetch error: ", error);
       }
    };


    //below: this variable called "customerInfo" will store all new account info
    const [customerInfo, setCustomerInfo] = useState({
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        date_of_birth: "",
        password: "",
        phone_number: ""
    });
    const add_info_to_new_account = (event) => {
        setCustomerInfo({
            ...customerInfo, // keep all existing values
            //below: 
            // "name" in <input> will match "name" in setCustomerInfo()
            [event.target.name]: event.target.value //*** important */
        });
        //below: just to see on the browser-console what I am sending
        console.log(event.target.name, event.target.value);
    };
    // below: the function createAccount() sends data to back-end 
    const createAccount = (event) => {
        fetch("http://localhost:5053/customers/validateCreation",{ // API/server address
            method: "POST", // sending data
            headers: { // type of data we're sending.
                "Content-type": "application/json" // sending data in JSON format
            },
            // below: ***notice first_name in stringify() is matching 
            //                  first_name in <input> this is the object
            //                  being sent
            //                  "body" sends info to the backend
            // below: this is the JS object 
            //             which has everything from createAccount()
            body: JSON.stringify(customerInfo)
        });
        validationCreation();
        console.log(event.target.name, event.target.value);
    };
    return(
        <div className="AccountCreationPage_div">
            <div className="account_creation_input_div"> 
                <div className="phone_border_img_div">
                    <img 
                        className="phone_border_img"
                        src={phone_border_img}
                    />
                    <div className="phone_content_div">
                           <div className="user_info_entry_div">
                <form className="user_info_entry_form">
                    <input 
                        className="user_info_entry_input"
                        name="first_name" 
                        placeholder="First Name" 
                        onChange={add_info_to_new_account}/>
                    <input 
                        className="user_info_entry_input"
                        name="last_name" 
                        placeholder="Last Name" 
                        onChange={add_info_to_new_account}/>
                </form>
                <form className="user_info_entry_form">
                    <input 
                        className="user_info_entry_input"
                        name="email" 
                        placeholder="Email" 
                        onChange={add_info_to_new_account}/>
                </form>
                <form className="user_info_entry_form">
                    <input 
                        className="user_info_entry_input"
                        name="username" 
                        placeholder="Username" 
                        onChange={add_info_to_new_account}/>
                    <input
                        className="user_info_entry_input"
                        name="password" 
                        type="password"
                        placeholder="password" 
                        onChange={add_info_to_new_account}/>
                </form>
                <form className="user_info_entry_form">
                    <div className="DOB_txt_div">
                        <h5 className="DOB_txt"> Date Of Birth </h5>
                    </div>
                    <input
                        className="user_info_entry_input"
                        name="date_of_birth" 
                        type="date"
                        onChange={add_info_to_new_account}/>
                </form>
                <form className="user_info_entry_form">
                    <input
                        className="user_info_entry_input"
                        name="phone_number" 
                        placeholder="Phone Number" 
                        onChange={add_info_to_new_account}/>
                </form>
            </div>
                    </div>
                </div>
            </div>
           <div className="submit_backHome_bttns_div">
             <div className="account_creation_bttn_div">
                    <button 
                        type="button"
                        onClick={validationCreation}> {/* function  validationCreation() */}
                        Create Account
                    </button>
                </div>
                <div className="backHome_bttn_div">
                    <Link to={"/"}>
                        <button className="back_Home_bttn"> 
                            Back To <br/> 
                            Home Page
                        </button>
                    </Link>
                </div>
           </div>
        </div>
    );
}

export default AccountCreationPage;