
import './user_Home_page.css';

import { Link } from "react-router-dom"; // make img direct to other link
import { useEffect, useState } from 'react';
import { FaShoppingCart } from "react-icons/fa";

import img_computer_service from "../../images/user_Pages_IMGs/computer_service_img.png";
import img_global_service from "../../images/user_Pages_IMGs/global_service_img.png";
import img_internet_service from "../../images/user_Pages_IMGs/internet_service_img.png";
import img_mobile_service from "../../images/user_Pages_IMGs/mobile_service_img.png";
import img_tv_service from "../../images/user_Pages_IMGs/TV_service_img.png";

function User_Home_page() {

  const [user, setUser] = useState(null);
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

//========== Function: display user's name =============================
  useEffect(() => {
    fetch("http://localhost:5053/user_login", {
      method: "GET",
      credentials: "include"
    })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not retrieve user");
      }
      return response.json();
    })
    .then((data) => {
      console.log("User received:", data)
      setUser(data);
    })
    .catch((error) => {
      console.error("Could not retrieve user:", error);
    });
    getCartCount();
  }, []);

//===================== REACT ===========================================
  return(
    <div className="user_Home_page_div">
      <div className="user_nav_div">
        <Link to="/My_Services">
          <button className='navBttn'>
            My Services
          </button>
        </Link>
        <Link to="/My_Cart">
          <button className='navBttn'> 
              <span> 
                My Cart <br/>
              </span>
              <FaShoppingCart size={20}/> <br/>

              {
                cartCount > 0 && (
                  <span className='cart_count'> 
                    {cartCount}
                  </span>
                )
              }
              
            
          </button>
        </Link>
      </div>
    <div className="user_title_div">
        <h1 className="greeting_txt">
          {
            user
            ? `Hi ${user.first_name} ${user.last_name.charAt(0)}.`
              
            : "Loading user..."
            
          }
        </h1>
        <h2 className="user_welcome_txt">
          <br/>  <br/> Welcome To Your  <br/> KN-Telecom Account
        </h2>
    </div>
    <div className="user_home_page_div">
      <div className="user_service_images_div">
        <div className="user_service_card service1_img"> 
          <Link to="/user_comp_services_page">
            <img 
            className="user_service_images"
            src={img_computer_service} alt="service1"/>
          </Link>
            <div className="user_info_box">
              <p> Our Computer Services </p>
            </div>
        </div>
        <div className="user_service_card service2_img"> 
          <Link to="/User_GlobalServicesPage">
            <img 
            className="user_service_images"
            src={img_global_service} alt="service1"
            />
          </Link>
            <div className="user_info_box">
              <p> Our Global Services </p>
            </div>
        </div>
        <div className="user_service_card service3_img"> 
          <Link to="/User_MobileServicesPage">
            <img 
            className="user_service_images"
            src={img_mobile_service} alt="service1"
            />
          </Link>
            <div className="user_info_box">
              <p> Our Mobile Services </p>
            </div>
        </div>
        <div className="user_service_card service4_img"> 
          <Link to="/User_TVServicesPage">
            <img 
            className="user_service_images"
            src={img_tv_service} alt="service1"
            />
          </Link>
            <div className="user_info_box">
              <p> Our Television Services </p>
            </div>
        </div>
        <div className="user_service_card service5_img"> 
          <Link to="/User_InternetServicesPage">
            <img 
            className="user_service_images"
            src={img_internet_service} alt="service1"
            />
          </Link>
          <div className="user_info_box">
            <p> Our Internet Services </p>
          </div>
        </div>
      </div>
    </div>
      <div className="logOut_bttn_div"> 
        <Link to="/">
          <button className='logOut_bttn'> 
            Log Out
          </button>
        </Link>
      </div>
    </div>
  );
  
  }


export default User_Home_page;