// Task Explanation:
//                  on this page, the user account failed 
//                  to be created, the failre of creation is 
//                  confirmed here, and the reason as to why 
//                  the failure occured is also stated. 
// 

import "./Non_Confirmation_AccountCreation.css"
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";

function Non_Confirmation_AccountCreation() {

    const location = useLocation();
    const {
        username_exists,
        email_exists, 
        phone_number_exists, 
    } = location.state || {};

    return (
        <div className="nonConfirmation_AccountCreation_page_div">
            <div className="reasons_for_non_creation_div">
                <h3> Your Account has not been created </h3>
                <h3> Reasons For Non-Creation: </h3>
                {username_exists && <h3> Username already exists </h3>}
                {email_exists && <h3> Email already exists </h3>}
                {phone_number_exists && <h3> Phone number already exists </h3>}

            </div>
            <div className="buttons_div">
                <div className="goBack_toCreate_bttn_div">
                    <Link to="/AccountCreationPage">
                        <button>
                            Back To <br/>
                            Account Creation
                        </button>
                    </Link>
                </div>
                <Link to="/">
                        <button>
                            Back To <br/>
                            Home Page
                        </button>
                    </Link>
            </div>
        </div>
    );
}

export default Non_Confirmation_AccountCreation;