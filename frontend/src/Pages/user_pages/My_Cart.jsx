import { useTransition } from "react";
import "./My_Cart.css";
import backGroundIMG from "./user_Pages_IMGs/My_Cart_IMG.png";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function My_Cart() {
  console.log("My_Cart component is rendering");
  console.log("Background path: ", backGroundIMG);

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  //below: states are to add a new service
  const [confirmServices, setConfirmServices] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [phones, setPhones] = useState([]);
  const [phoneServices, setPhoneServices] = useState([]);
  const [tvServices, setTvServices] = useState([]);
  const [internetServices, setInternetServices] = useState([]);

  //======================= Function: addNewServices ==========================
  const addNewServices = async () => {
    if (
      services.length === 0 &&
      phoneServices.length === 0 &&
      phones.length === 0 &&
      tvServices.length === 0 &&
      internetServices.length === 0
    ) {
      setErrorMessage("Your cart is empty.");
      return;
    }
    try {
      setConfirmServices(true);
      setErrorMessage("");
      setSuccessMessage("");

      const requests = [];
      //below: sending comp/global services for backend to to DB
      if (services.length > 0) {
        requests.push(
          fetch("http://localhost:5053/confirmCartServices", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }),
        );
      }

      //below: send TV services for backend to DB
      if (tvServices.length > 0) {
        requests.push(
          fetch("http://localhost:5053/confirmTvServices", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }),
        );
      }

      //below: send internet services for backend to DB
      if (internetServices.length > 0) {
        requests.push(
          fetch("http://localhost:5053/confirmInternetServices", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }),
        );
      }

      if (phoneServices.length > 0) {
        const mobileResponse = await fetch(
          "http://localhost:5053/confirmMobileServices",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        const mobileData = await mobileResponse.json();

        if(!mobileResponse.ok){
          throw new Error(
            mobileData.message || "Could not save mobile services"
          );
        }
      }

      if (phones.length > 0) {
        const phoneResponse = await fetch(
          "http://localhost:5053/confirmPhoneCart",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const phoneData = await phoneResponse.json();

        if (!phoneResponse.ok) {
          throw new Error(
            phoneData.message || "Could not save phones"
          );
        }
      }

      const responses = await Promise.all(requests);
      const responseData = await Promise.all(
        responses.map((response) => response.json()),
      );

      const failResponseIndex = responses.findIndex((response) => !response.ok);

      if (failResponseIndex !== -1) {
        throw new Error(
          responseData[failResponseIndex].message ||
            "Could not add your services.",
        );
      }

      setServices([]);
      setPhoneServices([]);
      setPhones([]);
      setTvServices([]);
      setInternetServices([]);
      setSuccessMessage("Your new services were successfully added");
    } catch (error) {
      console.error("Error confirming services:", error);
      setErrorMessage(error.message);
    } finally {
      setConfirmServices(false);
    }
  };

  //======================= Function: useEffect receieve Mycart-items from beckend =================================
  useEffect(() => {
    const getCartItems = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const phoneServiceResponse = await fetch(
          "http://localhost:5053/phoneServices",
          {
            method: "GET",
            credentials: "include",
          },
        );
        const phoneServicesData = await phoneServiceResponse.json();
        setPhoneServices(
          Array.isArray(phoneServicesData.phoneServices)
            ? phoneServicesData.phoneServices
            : [],
        );

        const servicesResponse = await fetch(
          "http://localhost:5053/cartServices",
          {
            method: "GET",
            credentials: "include",
          },
        );

        const servicesData = await servicesResponse.json();

        console.log("Services status:", servicesResponse.status);

        if (!servicesResponse.ok) {
          throw new Error(
            servicesData.message || "Could not retrieve cart services.",
          );
        }

        console.log("Requesting phones...");

        const phonesResponse = await fetch("http://localhost:5053/phoneCart", {
          method: "GET",
          credentials: "include",
        });

        const phonesData = await phonesResponse.json();
        console.log("Phones status:", phonesResponse.status);

        if (!phonesResponse.ok) {
          throw new Error(
            phonesData.message || "Could not retrieve phone cart.",
          );
        }

        console.log("Requesting TV services...");
        const tvServicesResponse = await fetch(
          "http://localhost:5053/tvServicesToCart",
          {
            method: "GET",
            credentials: "include",
          },
        );

        const tvServicesData = await tvServicesResponse.json();

        console.log("TV services status:", tvServicesResponse.status);

        if (!tvServicesResponse.ok) {
          throw new Error(
            tvServicesData.message || "Could not retrieve TV services.",
          );
        }

        console.log("Requesting Internet srvices...");
        const internetServicesResponse = await fetch(
          "http://localhost:5053/internetServices_SentTo_MyCart",
          {
            method: "GET",
            credentials: "include",
          },
        );

        const internetServicesData = await internetServicesResponse.json();
        //below: check what backend returns for logged in cx
        console.log("Internet cart API response:", internetServicesData);
        //below: check services that will be displayed
        console.log("Internet services array:", internetServicesData.internetServices);
        console.log(
          "Internet services status:",
          internetServicesResponse.status,
        );

        if (!internetServicesResponse.ok) {
          throw new Error(
            internetServicesData.message ||
              "Could not retrieve Internet services.",
          );
        }

        console.log("Services response:", servicesData);
        console.log("Phones response:", phonesData);
        console.log("TV services response:", tvServicesData);

        setServices(
          Array.isArray(servicesData.services) ? servicesData.services : [],
        );

        setPhones(
          Array.isArray(phonesData.phoneCart) ? phonesData.phoneCart : [],
        );

        setTvServices(
          Array.isArray(tvServicesData.tvServices)
            ? tvServicesData.tvServices
            : [],
        );

        setInternetServices(
          Array.isArray(internetServicesData.internetServices)
            ? internetServicesData.internetServices
            : [],
        );
      } catch (error) {
        console.error("Error retrieving cart:", error);
        setServices([]);
        setPhones([]);
        setPhoneServices([]);
        setTvServices([]);
        setInternetServices([]);
      } finally {
        setLoading(false);
      }
    };
    getCartItems();
  }, []);

  //=============== Function: remove item from cart ==========================
  const removeCartItem = async (serviceType, serviceName, cartItemId = null) => {
    try {
        setErrorMessage("");
      const response = await fetch("http://localhost:5053/removeItemFromCart", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceType,
          serviceName,
          cartItemId, // --> unique ID of the selected cart item 
        }),
      },
    );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not remove item");
      }

      const normalizedType = serviceType.trim().toLowerCase();

      //remove global or computer service
      if (
        normalizedType.includes("computer") ||
        normalizedType.includes("global")
      ) {
        setServices((currentServices) =>
          currentServices.filter(
            (service) => !(
                service.serviceType === serviceType && 
                service.serviceName === serviceName
            ),
          ),
        );
      }

      //remove device service
      else if (normalizedType.includes("device")) {
        //below: remove only the selected phone using it's unique cart ID
        setPhones((currentPhones) => 
          currentPhones.filter(
            (phone) => 
              Number(phone.cartDeviceId) !== Number(data.removedDeviceId)
          )
        );
        //below: remove mobile plan associated with the deleted cart phone
        setPhoneServices((currentServices) => 
          currentServices.filter(
            (service) => !(
              service.phoneSource === "CART_PHONE" && 
              Number(service.cartDeviceId) === Number(data.removedDeviceId)
            )
          )
        );
      }

      //remove mobile service
      else if (normalizedType.includes("mobile")) {
       //below: identify mobile plan using its unique cart ID 
       setPhoneServices((currentServices) => 
          currentServices.filter(
            (service) => 
              Number(service.cartItemId) !== Number(data.removedMobilePlanId)
          )
        );
      }

      //remove tv service service
      else if (normalizedType.includes("tv")) {
        setTvServices((currentServices) =>
          currentServices.filter(
            (service) => !(
                service.serviceType === serviceType && 
                service.serviceName === serviceName 
            ),
          ),
        );
      }

      //remove internet service
      else if (normalizedType.includes("internet")) {
        setInternetServices((currentServices) =>
          currentServices.filter(
            (service) => !(
                service.serviceType === serviceType && 
                service.serviceName === serviceName 
            ),
          ),
        );
      }
      console.log(data.message);
    } catch (error) {
      console.error("Remove error:", error);
      setErrorMessage(error.message);
    }
  };

  //======================= START OF REACT ====================================
  return (
    <div
      className="My_Cart_Page_div"
      style={{ backgroundImage: `url(${backGroundIMG})` }}
    >
      <div className="user_nav_div">
        <Link to="/My_Services">
          <button className="navBttn">My Services</button>
        </Link>
        <Link to="/UserHomePage">
          <button className="navBttn">Back To Home Page</button>
        </Link>
      </div>
      <h2 className="cart_title_txt"> Your Cart </h2>
      <div className="cart_table_div">
        <table className="cart_table">
          <thead>
            <tr>
              <th> Service Code </th>
              <th> Service Name </th>
              <th> Service Type </th>
              <th> Service Price </th>
              <th> Remove </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading cart...</td>
              </tr>
            ) : errorMessage ? (
              <tr>
                <td colSpan="5">{/** {errorMessage} */}</td>
              </tr>
            ) : services.length == 0 &&
              phones.length === 0 &&
              phoneServices.length === 0 &&
              tvServices.length === 0 &&
              internetServices.length === 0 ? (
              <tr>
                <td colSpan="5">Your cart is empty</td>
              </tr>
            ) : (
              services.map((service, index) => (
                <tr key={`${service.serviceCode}-${index}`}>
                  <td> {service.serviceCode} </td>
                  <td> {service.serviceName} </td>
                  <td> {service.serviceType} </td>
                  <td>${Number(service.servicePrice).toFixed(2)}</td>

                  {/* after this... */}
                  <td>
                    <button
                      className="remove_bttn"
                      onClick={() =>
                        removeCartItem(service.serviceType, service.serviceName)
                      }
                    >
                      <h4 className="remove_txt">Remove</h4>
                    </button>
                  </td>
                </tr>
              ))
            )}
            {phones.map((phone, index) => (
              <tr key={`phone-${phone.deviceName}-${index}`}>
                <td>DEV-PURCHASE</td>
                <td> {phone.deviceName} </td>
                <td> Device </td>
                <td>${Number(phone.price).toFixed(2)}</td>
                <td>
                  <button
                    className="remove_bttn"
                    onClick={() =>
                      removeCartItem(
                        "Device", 
                        phone.deviceName,
                        phone.cartDeviceId
                      )
                    }
                  >
                    <span className="remove_bttn">
                      <h4 className="remove_txt">Remove</h4>
                    </span>
                  </button>
                </td>
              </tr>
            ))}
            {phoneServices.map((service, index) => (
              <tr key={index}>
                <td>{service.serviceCode}</td>
                <td>{service.serviceName}</td>
                <td>{service.serviceType}</td>
                <td>${service.servicePrice}</td>
                <td>
                  <button
                    className="remove_bttn"
                    onClick={() =>
                      removeCartItem(
                        service.serviceType, 
                        service.serviceName,
                        service.cartItemId
                      )
                    }
                  >
                    <h4 className="remove_txt">Remove</h4>
                  </button>
                </td>
              </tr>
            ))}
            {tvServices.map((service, index) => (
              <tr key={index}>
                <td>{service.serviceCode}</td>
                <td>{service.serviceName}</td>
                <td>{service.serviceType}</td>
                <td>${Number(service.servicePrice).toFixed(2)}</td>
                <td>
                  <button
                    className="remove_bttn"
                    onClick={() =>
                      removeCartItem(service.serviceType, service.serviceName)
                    }
                  >
                    <h4 className="remove_txt">Remove</h4>
                  </button>
                </td>
              </tr>
            ))}
            {internetServices.map((service, index) => (
              <tr key={`internet-${service.serviceCode}-${index}`}>
                <td>{service.serviceCode}</td>
                <td>{service.serviceName}</td>
                <td>{service.serviceType}</td>
                <td>${Number(service.servicePrice).toFixed(2)}</td>
                <td>
                  <button
                    className="remove_bttn"
                    onClick={() =>
                      removeCartItem(service.serviceType, service.serviceName)
                    }
                  >
                    <h4 className="remove_txt">Remove</h4>
                  </button>
                </td>
              </tr>
            ))}

            <tr>
              {" "}
              {/* last row */}
              <td colSpan="5" className="last_row">
                <button
                  className="add_services_bttn"
                  onClick={addNewServices}
                  disabled={
                    confirmServices ||
                    (services.length === 0 &&
                      phoneServices.length === 0 &&
                      phones.length === 0 &&
                      tvServices.length === 0 &&
                      internetServices.length === 0)
                  }
                >
                  <h3 className="add_services_txt">
                    {confirmServices
                      ? "Adding Services..."
                      : "Add Your New Services"}
                  </h3>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        {successMessage && <p className="success_message">{successMessage}</p>}
        {errorMessage && <p className="error_message">{errorMessage}</p>}
      </div>
    </div>
  );
}

export default My_Cart;
