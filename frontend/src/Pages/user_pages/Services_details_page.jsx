
import "./Services_details_page.css";
import { Link } from "react-router-dom"; // make img direct to other link
import { FaShoppingCart } from "react-icons/fa";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";

function Services_details_page() {
    const [cartCount, setCartCount] = useState(0); 

    const [regularServices, setRegularServices] = useState([]);
    const [devicePlans, setDevicePlans] = useState([]);
    const [loadingDetails, setLoadingDetails] = useState(true);
    const [detailsError, setDetailsError] = useState("");

//=============== Function: get details of the services  =================================
    const getServiceDetails = async () => {
        try {

            setLoadingDetails(true);
            setDetailsError("");

            const [servicesResponse, devicePlansResponse] = 
                await Promise.all([
                    fetch("http://localhost:5053/servicesDetails", {
                        method: "GET",
                        credentials: "include",
                    }),

                    fetch("http://localhost:5053/devicePlanDetails", {
                        method: "GET",
                        credentials: "include",
                    }),
                ]);
            
            const servicesData = await servicesResponse.json();
            const devicePlansData = await devicePlansResponse.json();

            if (!servicesResponse.ok) {
                throw new Error (
                    servicesData.message || 
                    "Could not retrieve device-plan details"
                );
            }

            if (!devicePlansResponse.ok) {
                throw new Error(
                    devicePlansData.message || 
                    "Could not retrieve device-plan details"
                );
            }

            setRegularServices(
                Array.isArray(servicesData.services)
                ? servicesData.services 
                : []
            );

            setDevicePlans(
                Array.isArray(devicePlansData.devicePlans) 
                ? devicePlansData.devicePlans 
                : []
            );

        } catch (error) {
            console.error("Error retrieving service details:", error);
            setDetailsError(
                error.message || "Could not retrieve your service details"
            );

            setRegularServices([]);
            setDevicePlans([]);
        } finally {
            setLoadingDetails(false);
        }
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

//=========== below: execute the functions ========================================

  useEffect(() => {
    getCartCount();
    getServiceDetails();
  }, []);

//=========== below: calculation of totals =======================================
const totalMonthlyCost = regularServices.reduce(
    (total, service) => total + Number(service.servicePrice || 0), 0 );

const totalDeviceCost = devicePlans.reduce(
    (total, item) => 
        total + 
        Number(item.devicePrice || 0), 0
);


//============================ REACT =============================================
  return(
    <div className="Services_details_page_div">
        <div className="serv_user_nav_div1">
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
                <Link to="/UserHomePage">
                    <button className="navBttn"> 
                        Back To Home Page
                    </button>
                </Link>
        </div>
       <div className="the_two_tables_div"> 
        {
            detailsError && (
                <p className="service_details_error"> 
                    {detailsError}
                </p>
            )
        }
             <div className="reg_services_table_div">
            <h2 className="services_details_txt"> 
                Details of Your Services 
            </h2>
            <table className="reg_services_table"> 
                <thead> 
                    <tr> 
                        <th> Service Code </th>
                        <th> Service Name </th>
                        <th> Service Type </th>
                        <th> Purchase Type </th>
                        <th> Service Price </th>
                    </tr>
                </thead>
                <tbody> 
                    {
                        loadingDetails ? (
                            <tr>
                                <td colSpan="5"> Loading your services... </td>
                            </tr>
                        ) : regularServices.length === 0 ? (
                            <tr> 
                                <td colSpan="5"> 
                                    You do not currently have any services. 
                                </td>
                            </tr>
                        ) : (
                            regularServices.map((service) => (
                                <tr key={`${service.serviceType} - ${service.id}`}>
                                    <td> {service.serviceCode} </td>
                                    <td> {service.serviceName} </td>
                                    <td> {service.serviceType} </td>
                                    <td> {service.purchaseType} </td>
                                    <td> 
                                        ${Number(service.servicePrice).toFixed(2)}
                                    </td>
                                </tr>
                            ))
                        )
                    }

                </tbody>
            </table>
            <h3> Total Monthly Cost: ${totalMonthlyCost.toFixed(2)} </h3>
        </div>

        <div className="device_to_plan_table_div">
            <h2 className="services_details_4_phone_txt"> 
                Details of Services of Your Phone Devices
            </h2>
            <table className="device_to_plan_table"> 
                <thead> 
                    <tr> 
                        <th> Device Source </th>
                        <th> Device Price </th>
                        <th> Mobile Service Code </th>
                        <th> Mobile Service Price </th>
                    </tr>
                </thead>
                <tbody>
                    {
                        loadingDetails ? (
                            <tr> 
                                <td colSpan="4">
                                    Loading your devices...
                                </td>
                            </tr>
                        ) : devicePlans.length === 0 ? (
                            <tr> 
                                <td colSpan="4"> 
                                    You do not currently have 
                                    any devices connected to plans
                                </td>
                            </tr>
                        ) : (
                            devicePlans.map((item) => (
                                <tr key={item.connectionId}>
                                    <td> 
                                        {
                                            item.deviceSource === "OWN_PHONE"
                                            ? "Customer-owned phone"
                                            : item.deviceName || item.deviceSource

                                        }
                                    </td>
                                    <td> 
                                        ${Number(item.devicePrice || 0).toFixed(2)}
                                    </td>
                                    <td>
                                        {item.mobileServiceCode}
                                    </td>
                                    <td> 
                                        ${Number(item.mobileServicePrice || 0).toFixed(2)}
                                    </td>
                                </tr>
                            ))
                        )
                    }
                </tbody>
            </table>
            <h3> Total Device(s) Cost: ${totalDeviceCost.toFixed(2)} </h3>

        </div>
       </div>
    </div>

  );
}

export default Services_details_page;