// Task Explanation: 
//                  here we have all the routes to all the 
//                  web-pages of the web-app

import {BrowserRouter, Routes, Route} from "react-router-dom";

// front-pages 
import Home_page from "./Pages/Home_page";
import Comp_services_page from "./Pages/comp_services_page";
import GlobalServicesPage from "./Pages/GlobalServicesPage";
import MobileServicesPage from "./Pages/MobileServicesPage";
import TVServicesPage from "./Pages/TVServicesPage";
import InternetServicesPage from "./Pages/InternetServicesPage";
import LoginPage from "./Pages/LoginPage";
import AccountCreationPage from "./Pages/AccountCreationPage";
import Confirmation_AccountCreation from "./Pages/Confirmation_AccountCreation";
import Non_Confirmation_AccountCreation from "./Pages/Non_Confirmation_AccountCreation";
import Available_Phones_Page from "./Pages/Available_Phones_Page";
import PhonePlans_Page from "./Pages/PhonePlans_Page";

// user-pages
import UserHomePage from "./Pages/user_pages/user_Home_page";
import My_Cart from "./Pages/user_pages/My_Cart";
import My_Services from "./Pages/user_pages/My_Services";
import User_comp_services_page from "./Pages/user_pages/User_comp_services_page";
import User_GlobalServicesPage from "./Pages/user_pages/User_GlobalServicesPage";
import User_MobileServicesPage from "./Pages/user_pages/User_MobileServicesPage";
import User_TVServicesPage from "./Pages/user_pages/User_TVServicesPage";
import User_InternetServicesPage from "./Pages/user_pages/User_InternetServicesPage";
import User_Available_Phones_Page from "./Pages/user_pages/User_Available_Phones_Page";
import User_PhonePlans_Page from "./Pages/user_pages/User_PhonePlans_Page";
import Services_details_page from "./Pages/user_pages/Services_details_page";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home_page/>}/>
        <Route path="/comp_services_page" 
          element={<Comp_services_page />}/>
        <Route path="/GlobalServicesPage" 
          element={<GlobalServicesPage/>}/>
        <Route path="/MobileServicesPage"
          element={<MobileServicesPage/>}/>
        <Route path="/TVServicesPage"
          element={<TVServicesPage/>}/>
        <Route path="/InternetServicesPage"
          element={<InternetServicesPage/>}/>
        <Route path="/LoginPage"
          element={<LoginPage/>}/>
        <Route path="/AccountCreationPage"
          element={<AccountCreationPage/>}/>
        <Route path="/Confirmation_AccountCreation"
          element={<Confirmation_AccountCreation/>}/>
        <Route path="/Non_Confirmation_AccountCreation"
          element={<Non_Confirmation_AccountCreation/>}/>
        <Route path="/Available_Phones_Page"
          element={<Available_Phones_Page/>}/>
        <Route path="/PhonePlans_Page"
          element={<PhonePlans_Page/>}/>

{/* below: user_Page routes  */}

        <Route path="/UserHomePage"
          element={<UserHomePage/>}/>
        <Route path="/My_Cart"
          element={<My_Cart/>}/>
        <Route path="/My_Services"
          element={<My_Services/>}/>
        <Route path="/User_comp_services_page"
          element={<User_comp_services_page/>}/>
        <Route path="/User_GlobalServicesPage"
          element={<User_GlobalServicesPage/>}/>
        <Route path="/User_MobileServicesPage"
          element={<User_MobileServicesPage/>}/>
        <Route path="/User_TVServicesPage"
          element={<User_TVServicesPage/>}/>
        <Route path="/User_InternetServicesPage"
          element={<User_InternetServicesPage/>}/>
        <Route path="/User_Available_Phones_Page"
          element={<User_Available_Phones_Page/>}/>
        <Route path="/User_PhonePlans_Page"
          element={<User_PhonePlans_Page/>}/>
        <Route path="/Services_details_page"
          element={<Services_details_page/>}/>
        
          
      </Routes>
    </BrowserRouter>
  );
}

export default App;
