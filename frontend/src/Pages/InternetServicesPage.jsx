// Task Explanation:
//                  page that will display the offered Internet
//                  Services that KN Telecom offers.

import { useState } from "react";
import "./InternetServicesPage.css";
import { Link } from "react-router-dom";

function InternetServicesPage() {
  const [showDetails, setShowDetails] = useState(null);

  return (
    <div className="internet_services_page_div">
      <div className="packages_table_div">
        <h2 className="top_msg_txt"> 
          Our Provided Internet Services: 
        </h2>
        <table className="internet_packages_table">
          <thead>
            <tr>
              <th> Plan </th>
              <th> Speed </th>
              <th> Monthly Price </th>
              <th> Details </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td> KN Basic 250 </td>
              <td> 250 Mbps </td>
              <td> $39.95 </td>
              <td>
                <button
                  className="description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "basic" ? null : "basic")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Ultra 500 </td>
              <td> 500 Mps </td>
              <td> $49.95</td>
              <td>
                <button
                  className="description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "Ultra" ? null : "Ultra")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Gigabit 1K </td>
              <td> 1 Gbps </td>
              <td> $64.95 </td>
              <td>
                <button
                  className="description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "1K" ? null : "1K")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
            <tr>
              <td> KN Gigabit 2k </td>
              <td> 2 Gbps </td>
              <td> $79.95 </td>
              <td>
                <button
                  className="description_bttn"
                  onClick={() =>
                    setShowDetails(showDetails === "2K" ? null : "2K")
                  }
                >
                  Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/** ============================= desc_div ======== */}

      {
        showDetails && (
          <div className="internet_desc_div">
        {showDetails === "basic" && (
          <div className="description_box">
            <h3 className="desc_box_txt">
              Price: $39.95 <br/> <br/>
              The KN Basic 250 is best for families, gaming, <br/>
              multiple devices
            </h3>
          </div>
        )}
        {showDetails === "Ultra" && (
          <div className="description_box">
            <h3 className="desc_box_txt">
              Price: $49.95 <br/> <br/>
              The KN Ultra 500 is best for 4K streaming, <br/>
              remote work, smart homes
            </h3>
          </div>
        )}
        {showDetails === "1K" && (
          <div className="description_box">
            <h3 className="desc_box_txt">
              Price: $64.95 <br/> <br/>
              The KN Gigabit 1K is best for heavy gamers, <br/>
              content creators, large households
            </h3>
          </div>
        )}
        {showDetails === "2K" && (
          <div className="description_box">
            <h3 className="desc_box_txt">
                Price: $79.95 <br/> <br/>
                The KN Gigabit 2k is best for Power users with <br/>
                Wi-Fi 6E/7 equipment
            </h3>
          </div>
        )}
      </div>
      )}

        <Link to="/">
            <button className="back_home_bttn">
              Back To <br/>
              Home Page
            </button>
        </Link>
    
    </div>
  );
}

export default InternetServicesPage;
