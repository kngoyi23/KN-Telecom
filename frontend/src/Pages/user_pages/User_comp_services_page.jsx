// Task Explanation:
//                  page that will display the offered Computer
//                  Services that KN Telecom offers.

import "./User_comp_services_page.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import Swal from "sweetalert2";

function User_Comp_services_page() {
  
  const [cartCount, setCartCount] = useState(0); 
  const [openPanel, setOpenPanel] = useState(null);
  const [cartServices, setCartServices] = useState([]);

  const [popUpMsg, setPopUpMsg] = useState("");
  const [showPopUpMsg, setShowPopUpMsg] = useState(false);
  const [addingService, setAddingService] = useState(false);


//========= Function: pop-up helper =================================================
  const displayPopup = (msg) => {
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
  });


//=========== Function add service ==================================================
  const serviceToAdd = async (serviceCode, serviceName, serviceType, servicePrice) => {
    
    const serviceAlreadyExists = cartServices.some(
      (service) => service.serviceCode === serviceCode
    );

    if(serviceAlreadyExists){
      displayPopup("Service is already in your cart.");
      setOpenPanel(null);
      return;
    }
    
    try {
      setAddingService(true);
      const response = await fetch("http://localhost:5053/serviceToAdd", {
        method: "POST", 
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceCode: serviceCode,
          serviceName: serviceName,
          serviceType: serviceType,
          servicePrice: servicePrice,
        }),
      });

      const data = await response.json();

      if(!response.ok) {
        throw new Error(data.message || "Could not add the service.");
      }

      const newService = {
        serviceCode,
        serviceName,
        serviceType,
        servicePrice
      };

      setCartServices((previousServices) => [
        ...previousServices,
        newService,
      ]);

      await getCartCount();
      
      await Swal.fire({
        icon: "success",
        title: "Service Added!",
        text: "This service has been added to your cart.",
        confirmButtonText: "Okay",
        customClass: {
          popup: "service_added_popup",
          confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });


      setOpenPanel(null);
      console.log("Service added:", data);
    } catch (error) {
      console.error("Error adding service:", error);
      displayPopup(error.message || "Could not add this service to your cart.");
    }
    finally {
      setAddingService(false);
    }
  };

  // ===================================== REACT =====================================

  return (
    <div className="user_comp_services_page_div">
      {
        showPopUpMsg && (
          <div className="cart_msg_popUp_div">
            <p> {popUpMsg} </p>
          </div>
        )
      }
      <div className="inner_div">
      <div className="user_nav_div1">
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
              <FaShoppingCart size={30}/>
            </div>
          </button>
        </Link>
      </div>
          <div className="info_msg_txt_div">
            <h4 className="info_msg_txt">
              <br/> <br/> 
              At KN Telecom we <br />
              offer the following <br />
              Computer
              and <br /> IT Services:
            </h4>
          </div>
          <div className="user_button_div">
            <button
              onClick={() =>
                setOpenPanel(openPanel === "kn247" ? null : "kn247")
              }
            >
              KN Tech Support 24/7
            </button>
            {openPanel === "kn247" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt">
                  For $12.99,
                  the KN Tech Support 24/7
                  Unlimited access to certified technicians 
                  for remote troubleshooting, software issues, 
                  internet connectivity, and device setup available 
                  anytime, day or night.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("kn247","KN Tech Support 24/7", "Computer Service", 12.99)
                    }
                  > 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "antivirus" ? null : "antivirus")
            }
          >
            KN Anti Virus Plus
          </button>
          {openPanel === "antivirus" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt"> 
                  For $7.99 the KN Anti Virus Plus service offers
                  Real-time protection against viruses, malware, 
                  ransomware, and other online threats for up to 
                  5 devices, with automatic security updates.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("antivirus","KN Anti Virus Plus", "Computer Service", 7.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "cloudBackup" ? null : "cloudBackup")
            }
          >
            KN Cloud Backup
          </button>
          {openPanel === "cloudBackup" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt">
                  For $8.99 the KN Cloud Backup 
                  automatically backs up your important files, photos, 
                  and documents to secure cloud storage, making it easy 
                  to restore your data if your device is lost or damaged.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("cloudBackup","KN Cloud Backup", "Computer Service", 8.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "vpnsecure" ? null : "vpnsecure")
            }
          >
            KN VPN Secure
          </button>
          {openPanel === "vpnsecure" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt">
                  For $6.99 the KN VPN Secure encrypts your internet 
                  connection to protect your privacy, secure your personal 
                  information, and allow safe browsing on public Wi-Fi networks.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("vpnsecure","KN VPN Secure", "Computer Service", 6.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "compCare" ? null : "compCare")
            }
          >
            KN Computer Care
          </button>
          {openPanel === "compCare" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt"> 
                  At just $9.99 the KN Computer Care is 
                  Monthly system optimization that removes unnecessary
                  files, improves performance, installs updates, and 
                  helps keep your computer running smoothly.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("compCare","KN Computer Care", "Computer Service", 9.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "device_protect" ? null : "device_protect")
            }
          >
            KN Device Protection
          </button>
          {openPanel === "device_protect" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt"> 
                  For $11.99 KN's Device Protection
                  Covers eligible repairs or replacements for accidental 
                  damage and select hardware failures, helping 
                  reduce unexpected repair costs.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("device_protect","KN's Device Protection", "Computer Service", 11.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "id_protect" ? null : "id_protect")
            }
          >
            KN Identity Proection
          </button>
          {openPanel === "id_protect" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt"> 
                  At just $9.99 KN's Identity Proection
                  Monitors for signs of identity theft and data breaches, 
                  sending alerts if your personal information is found 
                  to be at risk online.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("id_protect","KN's Identity Proection", "Computer Service", 9.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="user_button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "smart_home" ? null : "smart_home")
            }
          >
            KN Smart Home Support
          </button>
          {openPanel === "smart_home" && (
              <div className="user_side_panel">
                <h3 className="user_comp_service_desc_txt"> 
                  For $8.99 KN's Smart Home Support is an
                  Expert assistance with installing, connecting, and 
                  troubleshooting smart home devices such as cameras, 
                  smart speakers, thermostats, and smart TVs.
                </h3>
                <div className="add_comp_service_bttn_div">
                  <button 
                    className="add_comp_service_bttn"
                    disabled={addingService}
                    onClick={() => 
                      serviceToAdd("smart_home","KN's Smart Home Support", "Computer Service", 8.99)
                    }> 
                    Add Service To Your Cart
                  </button>
                </div>
              </div>
            )}
          </div>
      <div className="user_back_home_bttn_div">
        <Link to={"/UserHomePage"}>
            <button>
                Back To <br/>
                Home Page
            </button>
        </Link>
      </div>
      </div>

    </div>
  );
}

export default User_Comp_services_page;