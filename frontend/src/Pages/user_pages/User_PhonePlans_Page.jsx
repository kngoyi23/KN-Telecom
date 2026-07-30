// Task Explanation:
//                  page that will display the offered TV
//                  Services that KN Telecom offers.

import "./User_PhonePlans_Page.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import Swal from "sweetalert2";

function User_PhonePlans_Page() {
  const [showPlanDesc, setShowPlanDesc] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const [showDevicePopUp, setShowDevicePopUp] = useState(false);
  const [selectedMobilePlan, setSelectedMobilePlan] = useState(null);
  const [selectedPhoneOption, setSelectedPhoneOption] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [cartPhones, setCartPhones] = useState([]);
  const [selectedCartDeviceId, setSelectedCartDeviceId] = useState(null);

  const [userDevices, setUserDevices] = useState([]);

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


  //========= Function: get all Cart-devices the User currently has ==========================
  useEffect(() => {
    const getCartPhones = async () => {
      try {
        const response = await fetch(
          "http://localhost:5053/availableCartPhones",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(
            data.message || "Could not retrieve cart phones"
          );
        }
        setCartPhones(
          Array.isArray(data.phoneCart)
          ? data.phoneCart 
          : []
        );
      } catch (error) {
        console.error("Could not load cart phones:", error);
        setCartPhones([]);
      }
    };
    getCartPhones();
  }, []);

  //========= Function: get all devices the User currently has ===============================
  useEffect( () => {
    const getUserDevices = async () => {
      try {
        const response = await fetch(
          "http://localhost:5053/userDevices",
          {
            method: "GET",
            credentials: "include",
          }
        );
        const data = await response.json();

        if(!response.ok) {
          throw new Error(
            data.message || "Could not retrieve your devices"
          );
        }
        setUserDevices(data.devices);
      } catch(error){
        console.error("Could not load user devices:", error);
        setUserDevices([]);
      }
    };
    getUserDevices();
  }, []);

  //========= Function: pop up for device seletion ===============================
  const openDevicePopUp = (
      serviceName, 
      serviceType, 
      serviceCode, 
      servicePrice
    ) => {
      const mobilePlan = {
        serviceName, 
        serviceType,
        serviceCode,
        servicePrice
      };

      setSelectedMobilePlan(mobilePlan);
      setSelectedPhoneOption(null);

      setSelectedDeviceId(null);
      setSelectedCartDeviceId(null);

      setShowDevicePopUp(true);
    };

//========= Function: to bring own device ===============================
  const confirmDeviceSelection = async () => {
    if(!selectedPhoneOption){
      alert("Please choose a phone option.");
      return; 
    }
    if(!selectedMobilePlan) {
      alert("No mobile plan was selected.");
      return;
    }

    if (
        selectedPhoneOption === "KN_PHONE" && 
        !selectedDeviceId
      ){
        alert("Please select your KN phone.");
        return;
    }

    if (
      selectedPhoneOption === "CART_PHONE" && 
      !selectedCartDeviceId
    ) {
      alert("Please select a phone from your cart.");
      return;
    }

    try {
      console.log("Selected mobile plan:", selectedMobilePlan);
      console.log("Selected phone option:", selectedPhoneOption);

      await addMobileService(
      selectedMobilePlan.serviceName,
      selectedMobilePlan.serviceType,
      selectedMobilePlan.serviceCode,
      selectedMobilePlan.servicePrice,
      selectedPhoneOption
    );

    setCartCount((previousCount) => previousCount + 1);

    //below: remove hone from dropdown once phoen is associated to a planm
    if (selectedPhoneOption === "KN_PHONE"){
      setUserDevices((currentDevices) => 
        currentDevices.filter((device) => device.id !== selectedDeviceId ));
    
    }

    //below: remove selected cart phones from available cart-phone options
    if (selectedPhoneOption === "CART_PHONE") {
      setCartPhones((currentPhones) => currentPhones.filter(
        (phone) => phone.cartDeviceId !== selectedCartDeviceId
      ))
    }

    setShowDevicePopUp(false);
    setSelectedMobilePlan(null);
    setSelectedPhoneOption(null);
    setSelectedDeviceId(null);
    setSelectedCartDeviceId(null);

    await Swal.fire({
                icon: "success",
                title: "Service Added!",
                text: `This Mobile Service has been added to your cart.`,
                confirmButtonText: "OK",
                customClass: {
                popup: "service_added_popup",
                confirmButton: "service_added_confirm_button"
        },
        buttonsStyling: false
      });
      setShowPlanDesc(null);
      
    } catch (error) {
      console.error("Could not add mobile service:", error);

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

  }

  //========= Function: add the phone service
  const addMobileService = async (
    serviceName,
    serviceType,
    serviceCode,
    servicePrice,
    phoneSource
  ) => {
    const response = await fetch("http://localhost:5053/addMobilityService", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        serviceName,
        serviceType,
        serviceCode,
        servicePrice,
        phoneSource,

        deviceId: 
          phoneSource === "KN_PHONE" 
          ? selectedDeviceId 
          : null,
        
        cartDeviceId:
          phoneSource === "CART_PHONE"
            ? selectedCartDeviceId 
            : null,
      }),
    });

    const data = await response.json();
    if(!response.ok){
      throw new Error(data.message || "Could not add mobile service")
    }
    console.log(data);
  };


//========================= REACT ================================================
  return (
    <div className="user_phone_plans_page_main_div">
      <div className="phone_plans_nav_bttns_div">
        <div className="phonePlans_services_bttn_div">
          <Link to="/My_Services">
            <button className="navBttn">My Services</button>
          </Link>
        </div>
        <div className="phonePlans_cart_bttn_div"> 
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
      <div className="user_main_msg_div">
        <h2 className="user_main_msg_txt">Here are our phone plans:</h2>
      </div>
      <div className="user_plans_bttns_div">
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "starter" ? null : "starter")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $25/month</h3>
          </button>
        </div>
        {/* ==================================== */}
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "essential" ? null : "essential")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $35/month</h3>
          </button>
        </div>
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "smart" ? null : "smart")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $45/month</h3>
          </button>
        </div>
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "connect" ? null : "connect")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $55/month</h3>
          </button>
        </div>
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "unlimited" ? null : "unlimited")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $65/month</h3>
          </button>
        </div>
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "premium" ? null : "premium")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $75/month</h3>
          </button>
        </div>
        <div className="user_entire_phone_plan_div">
          <button
            onClick={() =>
              setShowPlanDesc(showPlanDesc === "elite" ? null : "elite")
            }
            className="user_plan_bttn"
          >
            <h3>KN Starter - $85/month</h3>
          </button>
        </div>

        <div className="user_add_features_bttn_div">
          <Link to="/User_GlobalServicesPage">
            <button className="user_add_features_bttn">
              <h3 className="user_add_features_txt">
                Add Extra Phone Features
              </h3>
            </button>
          </Link>
          <Link to="/UserHomePage">
            <button className="user_backHome_bttn">
              <h3 className="user_backHome_txt">Back To Home Page</h3>
            </button>
          </Link>
        </div>
      </div>

      {/** ===================== msg location ============= */}
      <div className="user_main_msg_desc_for_all_div">
        {showPlanDesc === "starter" && (
          <div className="user_plan_desc_div1">
            <h3 className="user_desc_txt">
              Comes with 10 GB of high-speed 5G data, unlimited talk and text,
              plus hotspot support. Great for everyday smartphone users.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 10 GB",
                  "Mobile Service",
                  "KN10GB",
                  25,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "essential" && (
          <div className="user_plan_desc_div1">
            <h3 className="user_desc_txt">
              Enjoy 20 GB of 5G data with unlimited Canada-wide calling and
              texting. Ideal for streaming music, social media, and occasional
              video watching.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 20 GB",
                  "Mobile Service",
                  "KN20GB",
                  35,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "smart" && (
          <div className="user_plan_desc_div1">
            <h3 className="user_desc_txt">
              Includes 35 GB of high-speed data, unlimited talk and text, plus
              call display and voicemail. A balanced plan for work and
              entertainment.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 35 GB",
                  "Mobile Service",
                  "KN35GB",
                  45,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "connect" && (
          <div className="user_plan_desc_div1">
            <h3 className="user_desc_txt">
              Get 50 GB of premium-speed 5G data before reduced speeds,
              unlimited talk and text, and mobile hotspot access. Designed for
              heavy daily use.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 50 GB",
                  "Mobile Service",
                  "KN50GB",
                  55,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "unlimited" && (
          <div className="user_plan_desc_div2">
            <h3 className="user_desc_txt">
              Features 75 GB of high-speed 5G data, unlimited Canada-wide
              calling and texting, plus international texting. Perfect for
              frequent streamers and gamers.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 75 GB",
                  "Mobile Service",
                  "KN75GB",
                  65,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "premium" && (
          <div className="user_plan_desc_div">
            <h3 className="user_desc_txt">
              Includes 100 GB of premium 5G data, unlimited talk and text,
              hotspot support, and roaming options. Built for power users who
              need fast, reliable connectivity.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 100 GB",
                  "Mobile Service",
                  "KN100GB",
                  75,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}

        {showPlanDesc === "elite" && (
          <div className="user_plan_desc_div">
            <h3 className="user_desc_txt">
              Enjoy 150 GB of premium-speed data before reduced speeds,
              unlimited talk and text, hotspot sharing, and international
              texting. The ideal plan for customers who want the best mobile
              experience without worrying about data limits.
            </h3>
            <button
              className="add_internetService_bttn"
              onClick={() =>
                openDevicePopUp(
                  "KN Starter - 150 GB",
                  "Mobile Service",
                  "KN150GB",
                  85,
                )
              }
            >
              <h3 className="add_internetService_Txt">Add Service</h3>
            </button>
          </div>
        )}
      </div>
      {showDevicePopUp && selectedMobilePlan && (
          <div className="device_popup_overlay_div">
            <div className="device_popup_div">
              <button
                type="button"
                className="device_popup_close_bttn"
                onClick={() => {
                  setShowDevicePopUp(false);
                  setSelectedPhoneOption(null);
                  setSelectedDeviceId(null);
                  setSelectedCartDeviceId(null);
                  setSelectedMobilePlan(null);
                }}
                > 
                  X 
                </button>

                <h2> Add Mobile Service </h2>
                <p> How would you like to use {" "} 
                  <strong> {selectedMobilePlan.serviceName} </strong>
                </p>
                <div className="device_popup_options_div"> 
                  <button
                    type="button"
                    className={
                      selectedPhoneOption === "OWN_PHONE" 
                      ? "device_popup_option_bttn selected_device" 
                      : "device_popup_option_bttn"
                    }
                    onClick={() => {
                      setSelectedPhoneOption("OWN_PHONE");
                      setSelectedDeviceId(null);
                      setSelectedCartDeviceId(null);
                    }}
                    > 
                    Bring Your Own Phone

                    {
                      selectedPhoneOption === "OWN_PHONE" && (
                        <span className="selected_device_txt"> 
                          Selected 
                        </span>
                    )}
    
                  </button>

                  {
                    userDevices.length > 0 && (
                      <button
                        type="button"
                        className={
                          selectedPhoneOption === "KN_PHONE"
                          ? "device_popup_option_bttn selected_device" 
                          : "device_popup_option_bttn"
                        }
                        onClick={
                            () => {
                                    setSelectedPhoneOption("KN_PHONE");
                                    setSelectedDeviceId(null);
                                    setSelectedCartDeviceId(null);
                                  }
                        }
                      >
                        I have a KN-Phone

                        {
                          selectedPhoneOption === "KN_PHONE" && (
                            <>
                              {
                                userDevices.length > 0 ? (
                                  <select
                                    value={selectedDeviceId || ""}
                                    onChange={
                                      (event) => setSelectedDeviceId(Number(event.target.value))
                                      }
                                  >
                                    <option value="">
                                      Select Your KN Phone
                                    </option>
                                    {
                                      userDevices.map((device) => (
                                        <option 
                                          key={device.id}
                                          value={device.id}>
                                            {device.deviceName}
                                        </option>
                                      ))}
                                  </select>
                                ) : (
                                  <p> You do not currently have any KN phones. </p>
                                )
                              }
                            </>
                          )}
                      </button>
                    )}
                    {/** phone cart-button (below) */}
                    {
                      cartPhones.length > 0 && (
                        <button
                          type="button"
                          className={
                            selectedPhoneOption === "CART_PHONE"
                            ? "device_popup_option_bttn selected_device"
                            : "device_popup_option_bttn"
                          }
                          onClick={ () => {
                            setSelectedPhoneOption("CART_PHONE");
                            setSelectedCartDeviceId(null);
                            setSelectedDeviceId(null);
                          }}
                          >
                            Use A Phone From My Cart

                            {
                              selectedPhoneOption === "CART_PHONE" && (
                                <select
                                  value={selectedCartDeviceId || ""}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                  }}
                                  onChange={(event) => {
                                    setSelectedCartDeviceId(
                                      event.target.value
                                    );
                                  }}
                                  >
                                    <option value=""> 
                                      Select a Phone From My Cart
                                    </option>
                                    {
                                      cartPhones.map((phone) => (
                                        <option
                                          key={phone.cartDeviceId}
                                          value={phone.cartDeviceId}
                                        >
                                          {phone.deviceName} - $ 
                                          {Number(phone.price).toFixed(2)}
                                        </option>
                                      ))
                                    }

                                </select>
                              )
                            }
                        </button>
                      )
                    }
                </div>
                <button
                  type="button"
                  className="device_popup_confirm_bttn"
                  onClick={confirmDeviceSelection}
                  disabled={
                    (
                      !selectedPhoneOption || 
                      selectedPhoneOption === "KN_PHONE" && !selectedDeviceId
                    ) || 
                    (
                      selectedPhoneOption === "CART_PHONE" && 
                      !selectedCartDeviceId
                    )
                  }
                >
                  
                  OK

                </button>
          </div>
          </div>
        )}
    </div>
  );
}

export default User_PhonePlans_Page;
