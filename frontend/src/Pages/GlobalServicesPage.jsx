// Task Explanation:
//                  page that will display the offered Global
//                  Services that KN Telecom offers. 

import "./GlobalServicesPage.css";
import travel_connect_logo from "../images/Logos/KN_Travel_Connect_Logo.png";
import NA_unlimited_logo from "../images/Logos/KN_North_American_Unlimited_Logo.png";
import internationl_bus_connect_logo from "../images/Logos/KN_International_Business_Connect_Logo.png";
import global_text_logo from "../images/Logos/KN_Global_Texting_logo.png";
import global_pass_prem_logo from "../images/Logos/KN_Global_Pass_Premium_Logo.png";
import global_data_pass_logo from "../images/Logos/KN_Global_Data_Pass_Logo.png";
import worldwide_calling_logo from "../images/Logos/KN_Worldwide_Calling_Logo.png";

import { useState } from "react";
import { Link } from "react-router-dom";

function GlobalServicesPage() {
    const [hoverMessage, setHoverMessage] = useState({
        title: "",
        description: "",
        visible: false
    });
    return(
        <div className="global_services_page_div">
            <div className="backHomeGlobal_div">
                <Link to="/">
                    <button>
                        Back to <br/>
                        Home Page
                    </button>
                </Link>
            </div>
            <div className="globe_img_div">
                {hoverMessage.visible && (
                    <div className="description_div">
                        <h2> {hoverMessage.title} </h2>
                        <p> {hoverMessage.description} </p>
                    </div>
                )}
                <div className="icon icon_div1"
                    onMouseEnter={() => setHoverMessage({
                        title: "KN Travel Connect", 
                        description: "For $24.99 stay connected while traveling with " 
                        + "discounted international roaming rates for voice,"  
                        + "text, and mobile data in over 150 countries.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })}
                >
                    <img
                        className="img_logo"
                        src={travel_connect_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div2"
                    onMouseEnter={() => setHoverMessage({
                        title: "KN North America Unlimited", 
                        description: "For $14.99 Enjoy unlimited calling and texting between " 
                        + "Canada, the United States, and Mexico with no additional " 
                        + "long-distance charges.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })}
                >
                    <img
                        className="img_logo"
                        src={NA_unlimited_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div3"
                    onMouseEnter={() => setHoverMessage({
                        title: "KN International Business Connect ", 
                        description: "For $29.99 this service includes " 
                        + "discounted international calling, conference " 
                        + "calling features, and priority support for businesses " 
                        + "communicating with clients worldwide.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })}
                >
                    <img
                        className="img_logo"
                        src={internationl_bus_connect_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div4"
                    onMouseEnter={() => setHoverMessage({
                        title: "KN Global Texting ", 
                        description: "For $9.99 send unlimited international text messages " 
                        + "to supported mobile numbers in over 200 countries and " 
                        + "territories.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })}
                >
                    <img
                        className="img_logo"
                        src={global_text_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div5"
                   onMouseEnter={() => setHoverMessage({
                        title: "KN Global Pass Premium ", 
                        description: "For $39.99 get the complete international package " 
                        + "featuring unlimited worldwide calling, unlimited " 
                        + "global texting, international data roaming, and " + 
                        "preferred travel rates in one subscription.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })} 
                >
                    <img
                        className="img_logo"
                        src={global_pass_prem_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div6"
                    onMouseEnter={() => setHoverMessage({
                        title: "KN Global Data Pass ", 
                        description: "For $19.99 receive a monthly allowance of " 
                        + "high-speed international roaming data that can be used " + 
                        "in participating countries without unexpected " 
                        + "roaming fees.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })} 
                >
                    <img
                        className="img_logo"
                        src={global_data_pass_logo}
                        alt="Travel Connect "
                    />
                </div>
                <div className="icon icon_div7"
                     onMouseEnter={() => setHoverMessage({
                        title: "KN World Wide Calling ", 
                        description: "For $19.99 Make unlimited calls to over 80 " 
                        + "countries, keeping you connected with family, friends, " 
                        + "and business contacts around the world.",
                        visible: true
                    })}

                    onMouseLeave={() => setHoverMessage({
                        title: "",
                        description: "",
                        visible: false
                    })} 
                >
                    <img
                        className="img_logo"
                        src={worldwide_calling_logo}
                        alt="Travel Connect "
                    />
                </div>
            </div>
        </div>
    );
}

export default GlobalServicesPage;