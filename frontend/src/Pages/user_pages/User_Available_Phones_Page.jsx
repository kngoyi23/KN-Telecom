// Task Explanation:
//                  on this page, we have all the phone/mobile devices
//                  that the company offers.

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaShoppingCart } from "react-icons/fa";
import Swal from "sweetalert2";

import "./User_Available_Phones_Page.css";

import img_Apple_iPhone_17 from "../../images/Phones/Apple iPhone 17.png";
import img_Google_Pixel_9_Pro from "../../images/Phones/Google Pixel 9 Pro.png";
import img_Google_Pixel_10_Pro from "../../images/Phones/Google Pixel 10 Pro.png";
import img_Apple_iPhone_16 from "../../images/Phones/Iphone_16_Pro_Max.png";
import img_Nothing_Phone_3 from "../../images/Phones/Nothing Phone (3).png";
import img_OnePlus_13 from "../../images/Phones/OnePlus 13.png";
import img_Samsung_Galaxy_S25_Ultra from "../../images/Phones/Samsung Galaxy S25 Ultra.png";
import img_Samsung_Galaxy_Z_Fold7 from "../../images/Phones/Samsung Galaxy Z Fold7.png";
import img_Xiaomi_15_Ultra from "../../images/Phones/Xiaomi 15 Ultra.png";

function User_Available_Phones_Page() {
  const [showPhoneDesc, setShowPhoneDesc] = useState(null);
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

  useEffect(() => {
    getCartCount();
  }, []);


  //================= Function: to send device info to API ============================
  const addDeviceToCart = async (deviceName, devicePrice) => {
    try {
      const response = await fetch("http://localhost:5053/phoneCart", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          deviceName,
          price: devicePrice,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add device to cart");
      }
      const data = await response.json();
      console.log("Device sent to backend:", data);
      await getCartCount();
      await Swal.fire({
                icon: "success",
                title: "Service Added!",
                text: `This ${deviceName} has been added to your cart.`,
                customClass: {
                popup: "service_added_popup",
                confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });
      setShowPhoneDesc(null); // close phone desc box
    } catch (error) {
      console.error("Error adding device:", error);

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

    }
  };

  //=========== REACT ====================================================

  return (
    <div className="user_available_phones_page_div">
      <div className="user_bttns_col_div">
        {/* col1 ******************************************  */}
        <div className="user_col_div1">
          <div className="user_phone_row">
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Apple_iPhone_17}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "iphone17" ? null : "iphone17",
                  )
                }
              >
                Description
              </button>
            </div>
            <div className="user_phone_title_div">
              <h2 className="user_phone_title_txt">
                {" "}
                Apple iPhone 17 Pro Max{" "}
              </h2>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Google_Pixel_9_Pro}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "googlePix9" ? null : "googlePix9",
                  )
                }
              >
                Description
              </button>
            </div>
            <div className="user_phone_title_div">
              <h2 className="user_phone_title_txt"> Google Pixel 9 Pro </h2>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Google_Pixel_10_Pro}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "googlePix10" ? null : "googlePix10",
                  )
                }
              >
                Description
              </button>
            </div>
            <div className="user_phone_title_div">
              <h2 className="user_phone_title_txt"> Google Pixel 10 Pro </h2>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Nothing_Phone_3}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "nothing3" ? null : "nothing3",
                  )
                }
              >
                Description
              </button>
            </div>
            <div className="user_phone_title_div">
              <h2 className="user_phone_title_txt"> Nothing Phone (3) </h2>
            </div>
          </div>
        </div>

        {/* middle ******************************************  */}

        {showPhoneDesc && (
          <div className="user_msg_middle_div">
            {showPhoneDesc === "iphone17" && (
              <div className="user_hidden_box_iphone_div">
                <h4>
                  Apple iPhone 17 Pro Max <br />
                  <br /> Starting at approximately $1,199. Apple's latest
                  flagship features the powerful A19 Pro chip, a refined premium
                  design, and an advanced Pro camera system for exceptional
                  photos and videos. Its biggest advantages are industry-leading
                  performance, outstanding battery life, professional-grade
                  video recording, Apple Intelligence features, and seamless
                  integration with the Apple ecosystem.
                </h4>{" "}
                <br />
                <button
                  className="add_device_bttn"
                  onClick={() =>
                    addDeviceToCart("Apple iPhone 17 Pro Max ", 1199.0)
                  }
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "googlePix9" && (
              <div className="user_hidden_box_div">
                <h4>
                  Google Pixel 9 Pro <br />
                  <br /> Starting at approximately $999. The Pixel 9 Pro
                  delivers Google's signature camera experience with premium
                  hardware and AI capabilities. Its advantages include excellent
                  low-light photography, a smooth Android experience, useful AI
                  features, and long-term software support.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() => addDeviceToCart("Google Pixel 9 Pro", 999.0)}
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "googlePix10" && (
              <div className="user_hidden_box_div">
                <h4>
                  Google Pixel 10 Pro <br />
                  <br /> Starting at approximately $999. Google's latest
                  flagship focuses on AI-powered features and computational
                  photography. Its strengths are exceptional photo quality,
                  clean Android software, exclusive AI tools, and fast software
                  updates.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() => addDeviceToCart("Google Pixel 10 Pro", 999.0)}
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "nothing3" && (
              <div className="user_hidden_box_div">
                <h4>
                  Nothing Phone (3) <br />
                  <br /> Starting at approximately $799. The Nothing Phone (3)
                  stands out with its transparent design and customizable Glyph
                  lighting interface. Its main advantages are its unique design,
                  clean Android experience, useful AI features, and solid value
                  for the price.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() => addDeviceToCart("Nothing Phone (3)", 799.0)}
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "onePlus13" && (
              <div className="user_hidden_box_div">
                <h4>
                  OnePlus 13 <br />
                  <br /> Starting at approximately $899. The OnePlus 13 offers
                  flagship performance at a more affordable price than many
                  competitors. Its key advantages are ultra-fast charging,
                  strong battery life, a vibrant display, and top-tier
                  performance.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() => addDeviceToCart("OnePlus 13", 899.0)}
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "s25Ultra" && (
              <div className="user_hidden_box_SamsungS25_div">
                <h4>
                  Samsung Galaxy S25 Ultra <br />
                  <br /> Starting at approximately $1,299. Samsung's premium
                  flagship combines a powerful Snapdragon processor with a 200
                  MP camera and built-in S Pen. Its advantages include an
                  excellent AMOLED display, industry-leading zoom photography,
                  advanced AI features, and outstanding productivity tools.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() =>
                    addDeviceToCart("Samsung Galaxy S25 Ultra", 1299.0)
                  }
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "zFold7" && (
              <div className="user_hidden_box_div">
                <h4>
                  Samsung Galaxy Z Fold7 <br />
                  <br /> Starting at approximately $1,999. Samsung's flagship
                  foldable transforms from a smartphone into a tablet-sized
                  device. Its biggest advantages are unmatched multitasking, a
                  large immersive display, premium build quality, and
                  productivity-focused software.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() =>
                    addDeviceToCart("Samsung Galaxy Z Fold7", 1999.0)
                  }
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}

            {showPhoneDesc === "xiaomi" && (
              <div className="user_hidden_box_xiamoi_div">
                <h4>
                  Xiaomi 15 Ultra <br />
                  <br /> Starting at approximately $1,299. Designed for
                  photography enthusiasts, the Xiaomi 15 Ultra features a
                  Leica-engineered camera system and flagship hardware. Its
                  advantages include outstanding camera performance, fast
                  charging, a premium display, and powerful overall performance.
                </h4>
                <button
                  className="add_device_bttn"
                  onClick={() => addDeviceToCart("Xiaomi 15 Ultra ", 1299.0)}
                >
                  Add Device To Your Cart
                </button>
              </div>
            )}
          </div>
        )}

        {/* middle ******************************************  */}

        {/* col2 ******************************************  */}

        <div className="user_col_div2">
          <div className="user_phone_row">
            <div className="user_phone_title_div2">
              <h2 className="user_phone_title_txt"> OnePlus 13 </h2>
            </div>
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_OnePlus_13}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "onePlus13" ? null : "onePlus13",
                  )
                }
              >
                Description
              </button>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_title_div2">
              <h2 className="user_phone_title_txt">
                {" "}
                Samsung Galaxy S25 Ultra{" "}
              </h2>
            </div>
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Samsung_Galaxy_S25_Ultra}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(
                    showPhoneDesc === "s25Ultra" ? null : "s25Ultra",
                  )
                }
              >
                Description
              </button>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_title_div2">
              <h2 className="user_phone_title_txt"> Samsung Galaxy Z Fold7 </h2>
            </div>
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Samsung_Galaxy_Z_Fold7}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(showPhoneDesc === "zFold7" ? null : "zFold7")
                }
              >
                Description
              </button>
            </div>
          </div>
          <div className="user_phone_row">
            <div className="user_phone_title_div2">
              <h2 className="user_phone_title_txt"> Xiaomi 15 Ultra </h2>
            </div>
            <div className="user_phone_img_div">
              <img
                className="user_phone_img"
                src={img_Xiaomi_15_Ultra}
                alt="phone_pic"
              />
              <button
                className="user_descript_bttn"
                onClick={() =>
                  setShowPhoneDesc(showPhoneDesc === "xiaomi" ? null : "xiaomi")
                }
              >
                Description
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="outer_nav_div">
        <div className="user_mobile_nav_bttns_div">
          <div className="avail_phones_myserv_bttn_div"> 
            <Link to="/My_Services">
            <button className="navBttn">My Services</button>
          </Link>
          </div>
          <div className="avail_phones_mycart_bttn_div"> 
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
        </div>
        <div className="user_page_change_bttns_div">
          <div className="select_phone_plan_bttn_div1">
            <Link to="/User_PhonePlans_Page">
              <button className="select_phone_plan_bttn">
                Select A Phone Plan
              </button>
            </Link>
          </div>
          <div className="backHome_div1">
            <Link to="/UserHomePage">
              <button className="backHome_bttn1">Back To Home Page</button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default User_Available_Phones_Page;
