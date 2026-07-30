// Task Explanation:
//                  page that will display the offered Global
//                  Services that KN Telecom offers. 

import "./User_GlobalServicesPage.css";
import travel_connect_logo from "../../images/Logos/KN_Travel_Connect_Logo.png";
import NA_unlimited_logo from "../../images/Logos/KN_North_American_Unlimited_Logo.png";
import internationl_bus_connect_logo from "../../images/Logos/KN_International_Business_Connect_Logo.png";
import global_text_logo from "../../images/Logos/KN_Global_Texting_logo.png";
import global_pass_prem_logo from "../../images/Logos/KN_Global_Pass_Premium_Logo.png";
import global_data_pass_logo from "../../images/Logos/KN_Global_Data_Pass_Logo.png";
import worldwide_calling_logo from "../../images/Logos/KN_Worldwide_Calling_Logo.png";
import { FaShoppingCart } from "react-icons/fa";

import { useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { useEffect } from "react";

function GlobalServicesPage() {
    const [cartCount, setCartCount] = useState(0);
    const [hoverMessage, setHoverMessage] = useState({
        title: "",
        description: "",
        visible: false
    });


//=============== Function: get cart count =================================
  const getCartCount = async () => {
    try {
      const response = await fetch(
        "http://localhost:5053/getCartCount",
        {
          method: "GET",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not retrieve cart count"
        );
      }

      setCartCount(
        Number.isFinite(Number(data.cartCount))
        ? Number(data.cartCount) 
        : 0
      );

    } catch (error) {
      console.error("Error retrieving cart count:", error);
      setCartCount(0);
    }
  };

  useEffect(() => {
    getCartCount();
  }, []);


//=================== Function to send service to API ==========================================

    const addService = async (serviceName, serviceType,
                serviceCode, servicePrice) => {
        try {
            const storedCustomer = localStorage.getItem("customer");
            if (!storedCustomer) {
                console.error("No logged-in customer found");
                return; 
            }
            
            const customer = JSON.parse(storedCustomer);
            const response = await fetch("http://localhost:5053/serviceToAdd",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        serviceName, 
                        serviceType,
                        serviceCode,
                        servicePrice
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not add service.");
            }
            console.log("Service added:", data);
            await getCartCount();

            await Swal.fire({
                icon: "success",
                title: "Service Added!",
                text: `${serviceName} has been added to your cart.`,
                customClass: {
                popup: "service_added_popup",
                confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });

        } catch (error){
            console.error("Add service failed:", error);

            await Swal.fire({
                icon: "error",
                title: "Could Not Add Service",
                text: error.message,
                confirmButtonText: "Okay",
                customClass: {
                    popup: "service_error_popup",
                    confirmButton: "service_error_button"
                },
            });
        }
    }
//============ REACT ======================================================
    return(
        <div className="user_global_services_page_div">
            <div className="user_nav_div2">
        <Link to="/My_Services">
          <button className='navBttn'>
            My Services
          </button>
        </Link>
        <Link to="/My_Cart">
          <button className='navBttn'> 
            My Cart
            <div className='cart_div'>
              <span className='cart-count'> {cartCount} </span>
              <FaShoppingCart size={28}/>
            </div>
          </button>
        </Link>
      </div>
            <div className="user_backHomeGlobal_div">
                <Link to="/UserHomePage">
                    <button>
                        Back to <br/>
                        Home Page
                    </button>
                </Link>
            </div>
            <div className="user_globe_img_div">
                {hoverMessage.visible && (
                    <div className="user_description_div">
                        <h2> {hoverMessage.title} </h2>
                        <p> {hoverMessage.description} </p>
                    </div>
                )}
                <div className="user_icon_container user_icon_div1"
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
                        className="user_img_logo"
                        src={travel_connect_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div user_add_service_left">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN Travel Connect", 
                                "Global Service",
                                "GLOB-TRAVCON",
                                24.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div2"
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
                        className="user_img_logo"
                        src={NA_unlimited_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div user_add_service_left">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN North America Unlimited", 
                                "Global Service",
                                "GLOB-NAU",
                                14.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div3"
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
                        className="user_img_logo"
                        src={internationl_bus_connect_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div user_add_service_left">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN International Business Connect", 
                                "Global Service",
                                "GLOB-INT",
                                29.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div4"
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
                        className="user_img_logo"
                        src={global_text_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN Global Texting", 
                                "Global Service",
                                "GLOB-TXT",
                                9.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div5"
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
                        className="user_img_logo"
                        src={global_pass_prem_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN Global Pass Premium", 
                                "Global Service",
                                "GLOB-PP",
                                39.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div6"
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
                        className="user_img_logo"
                        src={global_data_pass_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN Global Data Pass", 
                                "Global Service",
                                "GLOB-DP",
                                19.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
                <div className="user_icon_container user_icon_div7"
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
                        className="user_img_logo"
                        src={worldwide_calling_logo}
                        alt="Travel Connect "
                    />
                    <div className="user_add_service_div">
                        <button 
                            className="add_serv_bttn"
                            onClick={() => addService( 
                                "KN World Wide Calling", 
                                "Global Service",
                                "GLOB-WWC",
                                19.99
                            )}
                            > 
                            Add Service
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GlobalServicesPage;
