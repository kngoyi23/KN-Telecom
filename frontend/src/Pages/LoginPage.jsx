// Task Explanation:
//                  this is the page that will prompt user 
//                  for login input. 

import "./LoginPage.css";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";


function LoginPage() {

    const navigate = useNavigate();

    // below: sending log info to backend
    const handleLogin = async () => {
        try {

            const response = await fetch( //asking to server.js
                "http://localhost:5053/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify(loginInfo),
                }
            );

            //below: data = JS object sent by backend to frontend
            const data = await response.json();
            console.log("Backend response: ", data);

            if(data.success){//if usernme is valid 

                console.log("Logged in customer:", data.customer.username);
                localStorage.setItem(
                    "customer",
                    JSON.stringify(data.customer)
                );
                console.log("Saved customer:", 
                    localStorage.getItem("customer")
                );

                Swal.fire({
                    icon: "success",
                    title: "Login Successful!",
                    text: "Welcome! to Your KN-Telecom Account",
                    timer: 2500,
                    showConfirmButton: false,
                    customClass: {
                        popup: "login_success_popup"
                    }
                }).then(() => {
                    navigate("/UserHomePage");
                });
            }
            else {
                Swal.fire({
                    icon: "error",
                    title: "Login Failed",
                    text: data.message,
                    confirmButtonText: "Try Again",
                    confirmButtonColor: "#2450A7",
                    buttonsStyling: false,

                    customClass: {
                        popup: "login_error_popup"
                    }
                });
            }
            
        } catch (error) {
            console.error("Login request failed:", error);
            alert("Unable to login, ");
        }
    };


    const [loginInfo, setLoginInfo] = useState({
        username: "",
        password: "",
    });

    useEffect(() => {
        console.log(loginInfo);
    }, [loginInfo]);

    const passVerification = (event) => {//updates on web-console
        setLoginInfo({
            ...loginInfo, // loginInfo will store all user-typed info as an object
            [event.target.name]: event.target.value // values stored
        });
        console.log(loginInfo);
    };
    return (
        <div className="loginPage_div">
            <div className="login_inputs_div">
                <h2 className="msg_txt"> 
                    Returning User? <br/>
                    Login 
                </h2>
                <h1 className="smiley_txt"> &#128522; </h1>
                <div className="login_input_user_div">
                    <input
                        name="username"
                        type="text"
                        placeholder="username"
                        onChange={passVerification}/>
                </div>
                <div className="login_input_pass_div">
                    <input
                        name="password"
                        type="password"
                        placeholder="password"
                        onChange={passVerification}/>
                </div>
            </div>
            <div className="bttns_div">
                <div className="login_bttn_div">
                    <button 
                        className="login_bttn"
                        onClick={handleLogin}
                        > 
                            Login
                        </button>
                </div>
                <div className="backHome_login_bttn_div">
                    <Link to={"/"}>
                        <button className="backHome_login_bttn"> 
                            Back To <br/> 
                            Home Page
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default LoginPage; 
