
import CustomerForm from "./CustomerForm";
import './Home_page.css';

import comp_services_page from "./comp_services_page";

import { Link } from "react-router-dom"; // make img direct to other link

import img_computer_service from "../images/computer_service_img.png"
import img_global_service from "../images/global_service_img.png";
import img_internet_service from "../images/internet_service_img.png";
import img_mobile_service from "../images/mobile_service_img.png";
import img_tv_service from "../images/TV_service_img.png"

function Home_page() {
  return(
    <div className="Home_page_div">
    <div className="title_div">
        
    </div>
    <div className="home_page_div">
      <div className="service_images_div">
        <div className="service_card service1_img"> 
          <Link to="/comp_services_page">
            <img 
            className="service_images"
            src={img_computer_service} alt="service1"/>
          </Link>
            <div className="info_box">
              <p> Our Computer Services </p>
            </div>
        </div>
        <div className="service_card service2_img"> 
          <Link to="/GlobalServicesPage">
            <img 
            className="service_images"
            src={img_global_service} alt="service1"
            />
          </Link>
            <div className="info_box">
              <p> Our Global Services </p>
            </div>
        </div>
        <div className="service_card service3_img"> 
          <Link to="/MobileServicesPage">
            <img 
            className="service_images"
            src={img_mobile_service} alt="service1"
            />
          </Link>
            <div className="info_box">
              <p> Our Mobile Services </p>
            </div>
        </div>
        <div className="service_card service4_img"> 
          <Link to="TVServicesPage">
            <img 
            className="service_images"
            src={img_tv_service} alt="service1"
            />
          </Link>
            <div className="info_box">
              <p> Our Television Services </p>
            </div>
        </div>
        <div className="service_card service5_img"> 
          <Link to="InternetServicesPage">
            <img 
            className="service_images"
            src={img_internet_service} alt="service1"
            />
          </Link>
          <div className="info_box">
            <p> Our Internet Services </p>
          </div>
        </div>
      </div>
      <div className="home_page_buttons_div">
        <Link to="LoginPage">
          <button> Log in </button>
        </Link>
        <Link to="AccountCreationPage">
          <button> Register now to create your user account </button>
        </Link>
      </div>
    </div>

    </div>
  );
  
  }


export default Home_page;