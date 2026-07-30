// Task Explanation:
//                  page that will display the offered TV
//                  Services that KN Telecom offers. 

import "./PhonePlans_Page.css";
import { useState } from "react";
import { Link } from "react-router-dom";

function Available_PhonePlans_Page(){

    const [showPlanDesc, setShowPlanDesc] = useState(null);

    return(
        <div className="phone_plans_page_main_div">
            <div className="main_msg_div">
                <h2 className="main_msg_txt"> 
                    Here are our phone plans: 
                </h2>
            </div>
            <div className="plans_bttns_div">
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "starter" ? null : "starter")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $25/month 
                    </h3> 
                </button>
                </div>
                {/* ==================================== */}
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "essential" ? null : "essential")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $35/month 
                    </h3> 
                </button>
                </div>
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "smart" ? null : "smart")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $45/month 
                    </h3> 
                </button>
                </div>
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "connect" ? null : "connect")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $55/month 
                    </h3> 
                </button>
                </div>
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "unlimited" ? null : "unlimited")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $65/month 
                    </h3> 
                </button>
                </div>
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "premium" ? null : "premium")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $75/month 
                    </h3> 
                </button>
                </div>
                <div className="entire_phone_plan_div">
                    <button 
                    onClick={() => 
                        setShowPlanDesc(showPlanDesc === "elite" ? null : "elite")
                    }
                    className="plan_bttn"> 
                    <h3> 
                        KN Starter - $85/month 
                    </h3> 
                </button>
                </div>
               
                <div className="add_features_bttn_div">
                    <Link to="/GlobalServicesPage">
                        <button className="add_features_bttn"> 
                            <h3 className="add_features_txt"> 
                                Add Extra Phone Features
                            </h3> 
                        </button>
                    </Link>
                    <Link to="/">
                        <button className="backHome_bttn"> 
                            <h3 className="backHome_txt"> 
                                Back To
                                Home Page
                            </h3> 
                        </button>
                    </Link>
                </div>
            </div>

            {/** ===================== msg location ============= */}
            <div className="main_msg_desc_for_all_div">

                {
                    showPlanDesc === "starter" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Comes with 10 GB of high-speed 5G data, 
                                unlimited talk and text, plus hotspot support. 
                                Great for everyday smartphone users.
                            </h3>
                        </div>
                )}
                
                {
                    showPlanDesc === "essential" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                               Enjoy 20 GB of 5G data with unlimited Canada-wide 
                               calling and texting. Ideal for streaming music, 
                               social media, and occasional video watching.
                            </h3>
                        </div>
                )}

                {
                    showPlanDesc === "smart" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Includes 35 GB of high-speed data, unlimited 
                                talk and text, plus call display and voicemail. 
                                A balanced plan for work and entertainment.
                            </h3>
                        </div>
                )}

                {
                    showPlanDesc === "connect" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Get 50 GB of premium-speed 5G data before 
                                reduced speeds, unlimited talk and text, 
                                and mobile hotspot access. Designed for 
                                heavy daily use.
                            </h3>
                        </div>
                )}

                {
                    showPlanDesc === "unlimited" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Features 75 GB of high-speed 5G data, 
                                unlimited Canada-wide calling and texting, 
                                plus international texting. Perfect for 
                                frequent streamers and gamers.
                            </h3>
                        </div>
                )}

                {
                    showPlanDesc === "premium" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Includes 100 GB of premium 5G data, 
                                unlimited talk and text, hotspot support, 
                                and roaming options. Built for power users 
                                who need fast, reliable connectivity.
                            </h3>
                        </div>
                )}

                 {
                    showPlanDesc === "elite" && (
                        <div className="plan_desc_div">
                            <h3 className="desc_txt"> 
                                Enjoy 150 GB of premium-speed data before 
                                reduced speeds, unlimited talk and text, 
                                hotspot sharing, and international texting. 
                                The ideal plan for customers who want the 
                                best mobile experience without worrying 
                                about data limits.
                            </h3>
                        </div>
                    )}

            </div>

        </div>
    );
}

export default Available_PhonePlans_Page;