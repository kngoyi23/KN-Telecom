// Task Explanation:
//                  on this page, the user account is created, or failed 
//                  to be created, and either of those events gets
//                  confirmed here before being edirected to the 
//                  main page. 

import "./Confirmation_AccountCreation.css";
import { useNavigate } from "react-router-dom"; // to redirect app to another page
import { useEffect } from "react"; // to redirect app to another page 

function Confirmation_AccountCreation() {

    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate("/") // page to go to afterwards... 
        }, 8000); // 5 seconds wait
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="Confirmation_AccountCreation_page_div">
            <div className="title_div">
                <h3> 
                    Your Account Has Been Created...
                    You will be redirected to the Home page shortly... 
                </h3>
            </div>
            <div className="msg_div">
            </div>
        </div>
    );
}

export default Confirmation_AccountCreation; 