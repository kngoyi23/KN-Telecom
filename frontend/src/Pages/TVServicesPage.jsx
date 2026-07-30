// Task Explanation:
//                  page that will display the offered TV
//                  Services that KN Telecom offers. 

import "./TVServicesPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";

function TVServicesPage() {
    const [showTvPlanDesc, setShowTvPlanDesc] = useState(null);
    return(
        <div className="tv_services_page_div">
            <div className="tv_plans_menu_div">
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "basic" ? null: "basic")
                    }
                >
                    <h3> KN Basic TV </h3>
                </button>
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "family" ? null: "family")
                    }
                >
                    <h3> KN Family TV </h3>
                </button>
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "entertainment" ? null: "entertainment")
                    }
                >
                    <h3> KN Entertainment TV </h3>
                </button>
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "sports" ? null: "sports")
                    }
                >
                    <h3> KN Sports TV </h3>
                </button>
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "premium" ? null: "premium")
                    }
                >
                    <h3> KN Premium TV </h3>
                </button>
                <button className="tv_plan_bttn"
                    onClick={() => 
                        setShowTvPlanDesc(showTvPlanDesc === "ultimate" ? null: "ultimate")
                    }
                >
                    <h3> KN Ultimate TV </h3>
                </button>
            </div>
            {
                showTvPlanDesc === "basic" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt">
                            KN Basic TV - $24.99/month <br/> <br/> 
                            Description: <br/>
                            Enjoy over 50 popular channels including local news, 
                            entertainment, and family programming. A great choice 
                            for everyday viewing at an affordable price.
                        </h4>
                    </div>
            )}

            {
                showTvPlanDesc === "family" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt"> 
                            KN Family TV - $29.99/month <br/> <br/> 
                            Description: <br/> 
                            Includes 100+ channels featuring family favorites, 
                            kids' programming, sports, and lifestyle content. 
                            Perfect for households with viewers of all ages.
                        </h4>
                    </div>
            )}

            {
                showTvPlanDesc === "entertainment" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt"> 
                            KN Entertainment TV - $34.99/month <br/> <br/> 
                            Description: <br/> 
                            Access 150+ channels with premium entertainment, 
                            movies, documentaries, and specialty networks. 
                            Ideal for movie lovers and binge-watchers.
                        </h4>
                    </div>
            )}

            {
                showTvPlanDesc === "sports" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt"> 
                            KN Sports TV - $44.99/month <br/> <br/> 
                            Description: <br/> 
                            Watch 180+ channels including major sports networks, 
                            live events, and regional sports coverage. 
                            Never miss your favorite teams and leagues.
                        </h4>
                    </div>
            )}

            {
                showTvPlanDesc === "premium" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt"> 
                            KN Premium TV - $54.99/month <br/> <br/> 
                            Description: <br/> 
                            Enjoy 220+ channels with premium movie channels, 
                            sports, documentaries, news, and international 
                            content. 
                            Designed for viewers who want a complete TV experience.
                        </h4>
                    </div>
            )}

            {
                showTvPlanDesc === "ultimate" && (
                    <div className="tv_plan_desc_div">
                        <h4 className="tv_plan_desc_txt"> 
                            KN Ultimate TV - $64.99/month <br/> <br/> 
                            Description: <br/> 
                            Get access to 250+ channels, premium movie packages, 
                            sports, international programming, and on-demand content. 
                            The ultimate entertainment package for the whole family.
                        </h4>
                    </div>
            )}

            <div>
                <Link to="/">
                    <button className="back_home_bttn"> 
                        <h3 className="back_home_bttn_txt">
                            Back To <br/>
                            Home Page
                        </h3>
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default TVServicesPage;