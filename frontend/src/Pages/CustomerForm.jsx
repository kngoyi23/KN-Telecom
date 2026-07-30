// Task Explanation:
//                  creating front-end of web-app and customer forms for
//                  data entry.

import { useState } from "react";

function customerForm() {
  const [customer, setCostumer] = useState({
    name: "",
    first_name: "",
    last_name: "",
    email: "",
    date_of_birth: "",
    email: "",
    username: "",
    phone_number: "",
    phone_type: "",
    phone_plan_name: "",
    phone_monthly_cost: "",
    contract_start_date: "",
    contract_end_date: "", 
  });

  const handleChange = (e) => {
    setCostumer({
        ...customer,
        [e.target.name]: e.target.value
    });
  };

  const createCustomer = (e) => {
    e.preventDefault();
    fetch("http://localhost:5053/customers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(customer),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("Customer created:", data);
        alert("Customer created!");
      })
      .catch((err) => {
        console.log("Error:", err);
      });
  };

  return (
    <div className="user_creation_div">
      <form onSubmit={createCustomer}>
        <input name="first_name" placeholder="First Name" onChange={handleChange}/>
        <input name="last_name" placeholder="Last Name" onChange={handleChange}/>
        <input name="date_of_birth" placeholder="Date Of Birth" onChange={handleChange}/>
        <input name="email" placeholder="Email" onChange={handleChange}/>
        <input name="username" placeholder="Username" onChange={handleChange}/>
        <input name="phone_number" placeholder="Phone Number" onChange={handleChange}/>
        <input name="phone_type" placeholder="Phone Type" onChange={handleChange}/>
        <input name="phone_plan_name" placeholder="Phone Plan" onChange={handleChange}/>
        <input name="phone_monthly_cost" placeholder="Phone Monthly Cost" onChange={handleChange}/>
        <input name="contract_start_date" placeholder="Contract Start Date" onChange={handleChange}/>
        <input name="contract_end_date" placeholder="Contract End Date" onChange={handleChange}/>

        <button type="submit">Create Customer</button>

      </form>
    </div>


  );
}

export default customerForm;
