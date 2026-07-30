// Task Explanation:
//                  page that will display the offered Mobile
//                  Services that KN Telecom offers. 

import "./MobileServicesPage.css";
import { Link } from "react-router-dom";

function MobileServicesPage() {
    return(
        <div className="mobile_services_page_div">
            <div className="main_bttns_div">
                <div className="phone_bttns_div">
                    <Link to="/Available_Phones_Page">
                        <button className="phone_bttn"> 
                            Choose Your <br/>
                            Phone
                        </button>
                    </Link>
                </div>
                <div>
                   <Link to="/PhonePlans_Page">
                        <button className="plan_bttn">
                            Choose Your <br/>
                            Plan
                        </button>
                   </Link>
                </div>
                <Link>
                   <div className="backHome_bttn_mobile_div">
                     <Link to="/">
                        <button className="backHome_bttn">
                            Back To <br/>
                            Home Page
                        </button>
                     </Link>
                   </div>
                </Link>
            </div>
        </div>
    );
}

export default MobileServicesPage;