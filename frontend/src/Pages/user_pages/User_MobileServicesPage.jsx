// Task Explanation:
//                  page that will display the offered Mobile
//                  Services that KN Telecom offers.

import { Link } from "react-router-dom";
import "./User_MobileServicesPage.css";
import { FaShoppingCart } from "react-icons/fa";
import { useEffect, useState } from "react";

function User_MobileServicesPage() {
  const [cartCount, setCartCount] = useState(0);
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

//=================== REACT ===========================================
  return (
    <div className="user_mobile_services_page_div">
      <div className="user_main_bttns_div">
        <div className="mobile_service_cart_div">
          <Link to="/My_Services">
            <button className="service_navBttn">My Services</button>
          </Link>
            <Link to="/My_Cart">
          <button className='cart_navBttn'> 
            My Cart
            <div className='cart_div'>
              <span className='cart-count'> {cartCount} </span>
              <FaShoppingCart size={28}/>
            </div>
          </button>
        </Link>
        </div>
        <div className="user_phone_bttns_div">
          <div>
            <Link to="/User_Available_Phones_Page">
              <button className="user_phone_bttn">
                Choose Your <br />
                Phone
              </button>
            </Link>
          </div>
          <div>
            <Link to="/User_PhonePlans_Page">
              <button className="user_plan_bttn">
                Choose Your <br />
                Plan
              </button>
            </Link>
          </div>
        </div>
        <div className="user_backHome_bttn_mobile_div">
          <Link to="/UserHomePage">
            <button className="user_backHome_bttn">
              Back To <br />
              Home Page
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default User_MobileServicesPage;
