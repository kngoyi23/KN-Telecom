// Task Explanation:
//                  page that will display the offered TV
//                  Services that KN Telecom offers. 

import "./User_TVServicesPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import Swal from "sweetalert2";

function User_TVServicesPage() {
    const [showTvPlanDesc, setShowTvPlanDesc] = useState(null);
    const [cartServices, setCartServices] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    
    const [popUpMsg, setPopUpMsg] = useState("");
    const [showPopMsg, setShowPopUpMsg] = useState(false);
    const [addingService, setAddingService] = useState(false);


    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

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
          data.message || "Could not retreieve cart count"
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

  useEffect(()=> {
    getCartCount();
  },[]);


//================ Function: helper function for displayPopUpMsg =======================
    const displayPopUpMsg = (msg) => {
        setPopUpMsg(msg);
        setShowPopUpMsg(true);

        setTimeout(() => {
            setShowPopUpMsg(false);
        }, 2500);
    };

//================ Function: add tv services to cart =======================
    const addTvServiceToCart = async (
        serviceName, 
        serviceType, 
        serviceCode, 
        servicePrice
    ) => {

        const serviceAlreadyExists = cartServices.some(
            (service) => service.serviceCode === serviceCode
        );

        if (serviceAlreadyExists) {
            setShowTvPlanDesc(null);
            await Swal.fire({
                icon: "success",
                title: "Service Already Added!",
                text: `This Service is already in your cart.`,
                confirmButtonText: "OK",
                customClass: {
                popup: "service_added_popup",
                confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });
            return;
        }

        try {
            setSuccessMessage("");
            setErrorMessage("");
            setAddingService(true);

            const response = await fetch(
                "http://localhost:5053/addTvServiceToCart",
                {
                    method: "POST", 
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        serviceName,
                        serviceType,
                        serviceCode,
                        servicePrice
                    })
                }
            );
            const data = await response.json();
            if(!response.ok) {
                throw new Error(
                    data.message || 
                    "Could not add Tv services to cart..."
                );
            }
            const newService = {
                serviceName, 
                serviceType,
                serviceCode,
                servicePrice
            };
            setCartServices((previousService) => [
                ...previousService,
                newService,
            ]);

            setCartCount((previousCount) => previousCount + 1);

            await Swal.fire({
                icon: "success",
                title: "Service Added!",
                text: `${serviceName} has been added to your cart.`,
                confirmButtonText: "OK",
                customClass: {
                popup: "service_added_popup",
                confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });
            setShowTvPlanDesc(null);
            console.log("TV service added:", data);
            setShowTvPlanDesc(null);
        } catch (error) {
            console.error("Error adding TV service:", error);
            setShowTvPlanDesc(null);

             await Swal.fire({
        icon: "error",
        title: "Could Not Add Device",
        text: error.message,
        confirmButtonText: "Okay",
        customClass: {
          popup: "device_error_popup",
          confirmButton: "device_error_confrimation_button",
        },
        buttonsStyling: false,
      });

            
        } finally {
            setAddingService(false);
        }
    };


    return(
        <div className="User_MobileServicesPage_main_div"> 
        {
            showPopMsg && (
                <div className="tv_cart_popMsg_div">
                    <p> {popUpMsg} </p>
                </div>
            )
        }
            <div className="user_tv_plans_menu_div">
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "basic" ? null: "basic")
                    }
                >
                    <h3> KN Basic TV </h3>
                </button>
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "family" ? null: "family")
                    }
                >
                    <h3> KN Family TV </h3>
                </button>
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "entertainment" ? null: "entertainment")
                    }
                >
                    <h3> KN Entertainment TV </h3>
                </button>
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "sports" ? null: "sports")
                    }
                >
                    <h3> KN Sports TV </h3>
                </button>
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "premium" ? null: "premium")
                    }
                >
                    <h3> KN Premium TV </h3>
                </button>
                <button className="user_tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "ultimate" ? null: "ultimate")
                    }
                >
                    <h3> KN Ultimate TV </h3>
                </button>
            </div>
            {
                showTvPlanDesc === "basic" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt">
                            KN Basic TV - $24.99/month <br/> <br/> 
                            Description: <br/>
                            Enjoy over 50 popular channels including local news, 
                            entertainment, and family programming. A great choice 
                            for everyday viewing at an affordable price.
                        </h4>
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Basic TV", 
                                "TV Service",
                                "KN-TV-BASIC",
                                24.99
                            )}> 
                            Add Service
                        </button>
                    </div>
            )}

            {
                showTvPlanDesc === "family" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt"> 
                            KN Family TV - $29.99/month <br/> <br/> 
                            Description: <br/> 
                            Includes 100+ channels featuring family favorites, 
                            kids' programming, sports, and lifestyle content. 
                            Perfect for households with viewers of all ages.
                        </h4>
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Family TV", 
                                "TV Service",
                                "KN-TV-FAMILY",
                                29.99
                            )}> 
                            Add Service
                        </button>
                    </div>
            )}

            {
                showTvPlanDesc === "entertainment" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt"> 
                            KN Entertainment TV - $34.99/month <br/> <br/> 
                            Description: <br/> 
                            Access 150+ channels with premium entertainment, 
                            movies, documentaries, and specialty networks. 
                            Ideal for movie lovers and binge-watchers.
                        </h4> 
                        
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Entertainment TV", 
                                "TV Service",
                                "KN-TV-ENTERTAINMENT",
                                34.99
                            )}> 
                            Add Service
                        </button>

                    </div>
            )}

            {
                showTvPlanDesc === "sports" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt"> 
                            KN Sports TV - $44.99/month <br/> <br/> 
                            Description: <br/> 
                            Watch 180+ channels including major sports networks, 
                            live events, and regional sports coverage. 
                            Never miss your favorite teams and leagues.
                        </h4>
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Sports TV", 
                                "TV Service",
                                "KN-TV-SPORTS",
                                44.99
                            )}> 
                            Add Service
                        </button>
                    </div>
            )}

            {
                showTvPlanDesc === "premium" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt"> 
                            KN Premium TV - $54.99/month <br/> <br/> 
                            Description: <br/> 
                            Enjoy 220+ channels with premium movie channels, 
                            sports, documentaries, news, and international 
                            content. 
                            Designed for viewers who want a complete TV experience.
                        </h4>
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Premium TV", 
                                "TV Service",
                                "KN-TV-PREMIUM",
                                54.99
                            )}> 
                            Add Service
                        </button>
                    </div>
            )}

            {
                showTvPlanDesc === "ultimate" && (
                    <div className="user_tv_plan_desc_div">
                        <h4 className="user_tv_plan_desc_txt"> 
                            KN Ultimate TV - $64.99/month <br/> <br/> 
                            Description: <br/> 
                            Get access to 250+ channels, premium movie packages, 
                            sports, international programming, and on-demand content. 
                            The ultimate entertainment package for the whole family.
                        </h4>
                        <br/>
                        <button 
                            className="user_tv_add_serv_bttn"
                            disabled={addingService}
                            onClick={() => addTvServiceToCart(
                                "KN Ultimate TV", 
                                "TV Service",
                                "KN-TV-ULTIMATE",
                                64.99
                            )}> 
                            Add Service
                        </button>
                    </div>
            )}
            <div className="tv_bottom_bttns_div">
                <Link to="/My_Services"> 
                    <button className="user_back_serv_bttn"> 
                        <h3> My Services </h3>
                    </button>
                </Link>
                <Link to="/My_Cart"> 
                    <button className="user_back_cart_bttn">
                        <FaShoppingCart className="tv_cart"/>
                            {"\t"}
                        <span className="cart_count"> 
                            {cartCount} 
                        </span>
                        <h3> My Cart </h3>
                    </button>
                </Link>
                <Link to="/UserHomePage">
                    <button className="user_back_home_tv_bttn"> 
                        <h3 className="user_back_home_bttn_txt">
                            Back To <br/>
                            Home Page
                        </h3>
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default User_TVServicesPage;