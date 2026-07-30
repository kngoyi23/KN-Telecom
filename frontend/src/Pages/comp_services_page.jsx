// Task Explanation:
//                  page that will display the offered Computer
//                  Services that KN Telecom offers.

import "./comp_services_page.css";
import { useState } from "react";
import { Link } from "react-router-dom";

function Comp_services_page() {
  const [openPanel, setOpenPanel] = useState(null);

  return (
    <div className="comp_services_page_div">
      <div className="title_div1">
        
        <div className="addon_div">
          <h4 className="msg_div">
          At KN Telecom we <br />
          offer the following <br />
          Computer
          and <br /> IT Services:
        </h4>
          <div className="button_div">
            <button
              onClick={() =>
                setOpenPanel(openPanel === "kn247" ? null : "kn247")
              }
            >
              KN Tech Support 24/7
            </button>
            {openPanel === "kn247" && (
              <div className="side_panel">
                For $12.99,
                the KN Tech Support 24/7
                Unlimited access to certified technicians 
                for remote troubleshooting, software issues, 
                internet connectivity, and device setup available 
                anytime, day or night.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "antivirus" ? null : "antivirus")
            }
          >
            KN Anti Virus Plus
          </button>
          {openPanel === "antivirus" && (
              <div className="side_panel">
                For $7.99 the KN Anti Virus Plus service offers
                Real-time protection against viruses, malware, 
                ransomware, and other online threats for up to 
                5 devices, with automatic security updates.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "cloudBackup" ? null : "cloudBackup")
            }
          >
            KN Cloud Backup
          </button>
          {openPanel === "cloudBackup" && (
              <div className="side_panel">
                For $8.99 the KN Cloud Backup 
                automatically backs up your important files, photos, 
                and documents to secure cloud storage, making it easy 
                to restore your data if your device is lost or damaged.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "vpnsecure" ? null : "vpnsecure")
            }
          >
            KN VPN Secure
          </button>
          {openPanel === "vpnsecure" && (
              <div className="side_panel">
                For $6.99 the KN VPN Secure Encrypts your internet 
                connection to protect your privacy, secure your personal 
                information, and allow safe browsing on public Wi-Fi networks.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "compCare" ? null : "compCare")
            }
          >
            KN Computer Care
          </button>
          {openPanel === "compCare" && (
              <div className="side_panel">
                At just $9.99 the KN Computer Care is 
                Monthly system optimization that removes unnecessary
                files, improves performance, installs updates, and 
                helps keep your computer running smoothly.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "device_protect" ? null : "device_protect")
            }
          >
            KN Device Protection
          </button>
          {openPanel === "device_protect" && (
              <div className="side_panel">
                For $11.99 KN's Device Protection
                Covers eligible repairs or replacements for accidental 
                damage and select hardware failures, helping 
                reduce unexpected repair costs.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "id_protect" ? null : "id_protect")
            }
          >
            KN Identity Proection
          </button>
          {openPanel === "id_protect" && (
              <div className="side_panel">
                At just $9.99 KN's Identity Proection
                Monitors for signs of identity theft and data breaches, 
                sending alerts if your personal information is found 
                to be at risk online.
              </div>
            )}
          </div>
          <div className="button_div">
            <button
            onClick={() =>
              setOpenPanel(openPanel === "smart_home" ? null : "smart_home")
            }
          >
            KN Smart Home Support
          </button>
          {openPanel === "smart_home" && (
              <div className="side_panel">
                For $8.99 KN's Smart Home Support is an
                Expert assistance with installing, connecting, and 
                troubleshooting smart home devices such as cameras, 
                smart speakers, thermostats, and smart TVs.
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="back_home_bttn_div">
        <Link to={"/"}>
            <button>
                Back To <br/>
                Home Page
            </button>
        </Link>
      </div>
    </div>
  );
}

export default Comp_services_page;
