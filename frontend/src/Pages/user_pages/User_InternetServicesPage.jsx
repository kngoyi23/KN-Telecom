// Task Explanation:
//                  page that will display the offered Internet
//                  Services that KN Telecom offers.

import { useEffect, useState } from "react";
import "./User_InternetServicesPage.css";
import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";

function User_InternetServicesPage() {

  const [showDetails, setShowDetails] = useState(null);
  const [cartServices, setCartServices] = useState([]);

  const [popUpMsg, setPopUpMsg] = useState("");
  const [showPopUpMsg, setShowPopUpMsg] = useState(false);
  const [addingService, setAddingService] = useState(false);

  const [cartCount, setCartCount] = useState(0);

  //====== Function: help function for addInternetServices ===========================
  const displayPopUpMsg = (msg) => {
    setPopUpMsg(msg);
    setShowPopUpMsg(true);
    setTimeout(() => {
      setShowPopUpMsg(false);
    }, 2500);
  };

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

  useEffect(() => {
    getCartCount();
  }, []);



  // ====== Function: take userinput to send to server ===============================
  const addInternetService = async (serviceName, serviceCode, servicePrice) => {
    
    const serviceAlreadyExists = cartServices.some(
      (service) => service.serviceCode === serviceCode
    );

    if (serviceAlreadyExists) {
      displayPopUpMsg("This service is already in your cart.");
      setShowDetails(null);
      return;
    }

    try {
      setAddingService(true); 
      const response = await fetch(
        "http://localhost:5053/addInternetServiceToCartArray",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serviceName: serviceName,
            serviceType: "Internet Service",
            serviceCode: serviceCode,
            servicePrice: servicePrice,
          }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add the service");
        return;
      }
      const newService = {
        serviceName,
        serviceType: "Internet Service",
        serviceCode,
        servicePrice
      };

      setCartServices((previousService) => [
        ...previousService,
        newService,
      ]);

      setCartCount((previousCount) => previousCount + 1);

      displayPopUpMsg(`${serviceName} was added to your cart.`);
      setShowDetails(null);

      console.log("Internet service added:", data);
      console.table(data.internet_services);

    } catch (error) {
      console.error("Error adding internet service:", error);
      
      const message = error.message || "Could not connect to the server.";
      const duplicateError = 
        message.toLowerCase().includes("already") || 
        message.toLowerCase().includes("duplicate");
      
      if(duplicateError) {
        displayPopUpMsg("This Service is already in your cart.");
      } else {
        displayPopUpMsg(message);
      }
      setShowDetails(null);
    } finally {
      setAddingService(false);
    }
  };

  return (
    <div className="User_InternetServicesPage_main_div">
      {
        showPopUpMsg && (
          <div className="internet_cart_popMsg_div">
            <p> {popUpMsg} </p>
          </div>
        )
      }
      <div className="user_packages_table_div">
        <h2 className="user_top_msg_txt">Our Provided Internet Services:</h2>
        <table className="user_internet_packages_table">
          <thead>
            <tr>
              <th> Plan </th>
              <th> Speed </th>
              <th> Monthly Price </th>
              <th> Details </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td> KN Basic 250 </td>
              <td> 250 Mbps </td>
              <td> $39.95 </td>
              <td>
                <button
                  className="user_description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "basic" ? null : "basic")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Ultra 500 </td>
              <td> 500 Mps </td>
              <td> $49.95</td>
              <td>
                <button
                  className="user_description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "Ultra" ? null : "Ultra")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Gigabit 1K </td>
              <td> 1 Gbps </td>
              <td> $64.95 </td>
              <td>
                <button
                  className="user_description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "1K" ? null : "1K")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Gigabit 2k </td>
              <td> 2 Gbps </td>
              <td> $79.95 </td>
              <td>
                <button
                  className="user_description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "2K" ? null : "2K")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/** ============================= desc_div ======== */}

      {showDetails && (
        <div className="user_internet_desc_div">
          {showDetails === "basic" && (
            <div className="user_description_box">
              <h3 className="user_desc_box_txt">
                Price: $39.95 <br /> <br />
                The KN Basic 250 is best for families, gaming, <br />
                multiple devices
              </h3>
              <button
                className="internet_addServ_bttn"
                disabled={addingService}
                onClick={() =>
                  addInternetService("KN Basic 250", "KN-INT-BASIC-250", 39.95)
                }
              >
                <h3 className="internet_addServ_txt">Add Service</h3>
              </button>
            </div>
          )}
          {showDetails === "Ultra" && (
            <div className="user_description_box">
              <h3 className="user_desc_box_txt">
                Price: $49.95 <br /> <br />
                The KN Ultra 500 is best for 4K streaming, <br />
                remote work, smart homes
              </h3>
              <button
                className="internet_addServ_bttn"
                disabled={addingService}
                onClick={() =>
                  addInternetService("KN Ultra 500", "KN-ULTRA-500", 49.95)
                }
              >
                <h3 className="internet_addServ_txt">Add Service</h3>
              </button>
            </div>
          )}
          {showDetails === "1K" && (
            <div className="user_description_box">
              <h3 className="user_desc_box_txt">
                Price: $64.95 <br /> <br />
                The KN Gigabit 1K is best for heavy gamers, <br />
                content creators, large households
              </h3>
              <button
                className="internet_addServ_bttn"
                disabled={addingService}
                onClick={() =>
                  addInternetService("KN Gigabit 1K", "KN-GIGA-1K", 64.95)
                }
              >
                <h3 className="internet_addServ_txt">Add Service</h3>
              </button>
            </div>
          )}
          {showDetails === "2K" && (
            <div className="user_description_box">
              <h3 className="user_desc_box_txt">
                Price: $79.95 <br /> <br />
                The KN Gigabit 2k is best for Power users with <br />
                Wi-Fi 6E/7 equipment
              </h3>
              <button
                className="internet_addServ_bttn"
                disabled={addingService}
                onClick={() =>
                  addInternetService("KN Gigabit 2K", "KN-GIGA-2K", 79.95)
                }
              >
                <h3 className="internet_addServ_txt">Add Service</h3>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="internet_nav_bttns_div">
        <div className="internet_service_nav_bttn_div">
          <Link to="/My_Services">
            <button className="navBttn">My Services</button>
          </Link>
        </div>
        <div className="internet_service_nav_bttn_div">
          <Link to="/My_Cart">
            <button className="navBttn">
              My Cart
              <div className="cart_div">
                <span className="cart-count"> {cartCount} </span>
                <FaShoppingCart size={28} />
              </div>
            </button>
          </Link>
        </div>
        <div> 
          <Link to="/UserHomePage">
        <button className="internet_user_back_home_bttn">
          Back To <br />
          Home Page
        </button>
      </Link>
        </div>
      </div>
      
    </div>
  );
}

export default User_InternetServicesPage;
