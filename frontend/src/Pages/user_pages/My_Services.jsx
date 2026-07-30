

import './My_Services.css';
import backGroundIMG from "./user_Pages_IMGs/My_Services_IMG.png";
import { useEffect, useState } from 'react';
import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";

function My_Services() {
    console.log("My_Services component is rendering");
    console.log("Background path: ", backGroundIMG);

    const [cartCount, setCartCount] = useState(0);
    const [addedServices, setAddedServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    
    const [serviceToRemove, setServiceToRemove] = useState(null);
    const [removingService, setRemovingService] = useState(false);
    const [removeError, setRemoveError] = useState("");

//======================= Function: get cart count =================================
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

//======================= Function: useEffect =================================
    useEffect(() => {
        const showAllServices = async () => {
            try {
                setLoading(true);
                setErrorMessage("");

                const response = await fetch(
                    "http://localhost:5053/getAllServices",
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );
                const data = await response.json();
                console.log("My services API response:", data);

                if(!response.ok){
                    throw new Error(
                        data.message || 
                        "Could not retreive your services."
                    );
                }

                setAddedServices(
                    Array.isArray(data.services) 
                    ? data.services
                    : []
                );
            } catch (error) {
                console.error(
                    "Error retrieving services",
                    error
                );
                setErrorMessage(error.message);
                setAddedServices([]);
            } finally {
                setLoading(false);
            }
        };
        showAllServices();
        getCartCount();
    }, []);


//============== Function: warning box pops up ===============================
const openRemoveWarning = (service) => {
    setServiceToRemove(service);
    setRemoveError("");
};

//============== Function: cancel service removal ===============================
const cancelRemoveService = () => {
    if (removingService) {
        return;
    }
    setServiceToRemove(null);
    setRemoveError("");
}

//============== Function: permanently remove service from DB ========================
const confirmRemoveService = async () => {
    if (!serviceToRemove) {
        return; 
    }

    const serviceId = serviceToRemove.id;
    const serviceType = serviceToRemove.service_Type;

    try {
        setRemovingService(true);
        setRemoveError("");

        const response = await fetch(
            "http://localhost:5053/removeService",
            {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    serviceId: serviceToRemove.id,
                    serviceType: serviceToRemove.service_Type
                })
            }
        );
        const data = await response.json(); 
        if(!response.ok){
            throw new Error(
                data.message || "Could not remove the service."
            );
        }
        setAddedServices((currentServices) => 
            currentServices.filter((service) => 
            !(
                service.id === serviceToRemove.id && 
                service.service_Type === serviceToRemove.service_Type
            )
        )
        );
        setServiceToRemove(null); 
    } catch(error){
        console.error("Error removing service:", error);
        setRemoveError(error.message || "Could not remove the service.");
    } finally {
        setRemovingService(false);
    }
};
 

//======================= START OF REACT ====================================
    return(
        <div className="My_Services_Page_div"
            style={{ backgroundImage: `url(${backGroundIMG})`,}}
            > 
             <div className="user_serv_nav_div">
                <Link to="/My_Cart">
                    <button className='navBttn'>
                        <span> 
                            My Cart
                        </span>
                        <FaShoppingCart 
                            className='MyServ_cart_icon'
                            size={30}/>
                        {
                            cartCount > 0 && (
                                <span className='cart_count'>
                                    {cartCount}
                                </span>
                            )
                        }
                    </button>
                </Link>
                <Link to="/UserHomePage">
                    <button className='navBttn'> 
                        Back To Home Page 
                    </button>
                </Link>
                <Link to="/Services_details_page">
                    <button className='navBttn'> 
                        Services Details
                    </button>
                </Link>
            </div>
            <h2 className='services_title_txt'> Your Services </h2>


            <div className='services_table_div'>
                <table className='services_table'>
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
                            {
                                loading ? (
                                    <tr>
                                        <td colSpan="5">
                                            Loading Services...
                                        </td>
                                    </tr>
                                ) : errorMessage ? (
                                    <tr>
                                        <td colSpan="5"> 
                                            
                                            {/** {errorMessage} */}
                                        </td>
                                    </tr>
                                ) : addedServices.length === 0 ? (
                                    <tr>
                                        <td colSpan="5"> 
                                            You Have No Services At The Moment 
                                        </td>
                                    </tr>
                                ) : (
                                    addedServices.map((addedService, index) => (
                                        <tr key={`${addedService.service_Code}-${index}`}>
                                            <td> {addedService.service_Code} </td>
                                            <td> {addedService.service_Name} </td>
                                            <td> {addedService.service_Type} </td>
                                            <td> ${Number(addedService.service_Price).toFixed(2)} </td>

                                            {/* after this... */}
                                            <td> 
                                                <button 
                                                    type='button'
                                                    className='remove_bttn'
                                                    onClick={() => openRemoveWarning(addedService)}>
                                                    <h4 className='remove_txt'> 
                                                        Remove 
                                                    </h4>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )
                            }
                    </tbody>
                </table>
                {
                    errorMessage && (
                        <p className='error_message'>
                            {errorMessage}
                        </p>
                    )
                }
            </div>
            {
                serviceToRemove && (
                    <div 
                        className='remove_modal_overlay_div'
                        onClick={cancelRemoveService}>
                        
                        <div 
                            className='remove_modal_div'
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby='remove-warning-title'
                            onClick={(event) => event.stopPropagation()}
                        >
                            <h2 id="remove-warning-title"> 
                                Remove Service?
                            </h2>
                            <p> 
                                Are You sure you want to remove {" "}
                                <strong> 
                                    {serviceToRemove.service_Name}
                                </strong>
                                ? 
                            </p>
                            <p className='remove_warning_txt'>
                                This action cannot be undone.
                            </p>
                            {
                                removeError && (
                                    <p className='remove_modal_error'>
                                        {removeError}
                                    </p>
                                )
                            }
                        <div className='remove_modal_bttns_div'> 
                            <button 
                                type="button"
                                className='cancel_remove_bttn'
                                onClick={cancelRemoveService}
                                disabled={removingService}
                            >
                                Cancel
                            </button>

                            <button 
                                type="button"
                                className='confirm_remove_bttn'
                                onClick={confirmRemoveService}
                                disabled={removingService}
                            >
                                {
                                    removingService 
                                        ? "Removing..."
                                        : "Remove Service"
                                }
                            </button>
                            
                        </div>

                        </div>

                    </div>
                )
            }
        </div>
    );
}

export default My_Services; 