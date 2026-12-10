import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './Profile.css';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';

const Profile = () => {
  const [userDetails, setUserDetails] = useState({});
  const [updatedDetails, setUpdatedDetails] = useState({});
  const { setUserName } = useAppContext();
  const [changed, setChanged] = useState("");
  const [editMode, setEditMode] = useState(false);

  const navigate = useNavigate();

  // Check authentication
  useEffect(() => {
    const authtoken = sessionStorage.getItem("auth-token");

    if (!authtoken) {
      navigate("/app/login");
    } else {
      fetchUserProfile();
    }
  }, [navigate]);

  // Fetch user profile from session storage
  const fetchUserProfile = async () => {
    try {
      const authtoken = sessionStorage.getItem("auth-token");
      const email = sessionStorage.getItem("email");
      const name = sessionStorage.getItem("name");

      if (name && authtoken) {
        const storedUserDetails = {
          name: name,
          email: email
        };

        setUserDetails(storedUserDetails);
        setUpdatedDetails(storedUserDetails);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Enable edit mode
  const handleEdit = () => {
    setEditMode(true);
  };

  // Handle input changes
  const handleInputChange = (e) => {
    setUpdatedDetails({
      ...updatedDetails,
      [e.target.name]: e.target.value,
    });
  };

  // Submit updated profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const authtoken = sessionStorage.getItem("auth-token");
      const email = sessionStorage.getItem("email");

      if (!authtoken || !email) {
        navigate("/app/login");
        return;
      }

      // Split full name into firstName and lastName
      const nameParts = updatedDetails.name.trim().split(/\s+/);

      const payload = {
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(" ") || nameParts[0],
        email: email
      };

      // API request
      const response = await fetch(
        `${urlConfig.backendUrl}/api/auth/update`,
        {
          // Task 1: Set method
          method: "PUT",

          // Task 2: Set headers
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authtoken}`,
            "email": email
          },

          // Task 3: Set body
          body: JSON.stringify(payload)
        }
      );

      if (response.ok) {
        const data = await response.json();

        // Update authentication token
        if (data.authtoken) {
          sessionStorage.setItem("auth-token", data.authtoken);
        }

        // Task 4: Update user name in AppContext
        setUserName(updatedDetails.name);

        // Task 5: Update user name in session storage
        sessionStorage.setItem("name", updatedDetails.name);

        setUserDetails({
          name: updatedDetails.name,
          email: email
        });

        setEditMode(false);

        // Display success message
        setChanged("Name Changed Successfully!");

        setTimeout(() => {
          setChanged("");
          navigate("/");
        }, 1000);

      } else {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Failed to update profile");
      }

    } catch (error) {
      console.error("Error updating details:", error);
      setChanged("Failed to update profile!");
    }
  };

  return (
    <div className="profile-container">
      {editMode ? (
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={userDetails.email || ""}
              disabled
            />
          </label>

          <label>
            Name
            <input
              type="text"
              name="name"
              value={updatedDetails.name || ""}
              onChange={handleInputChange}
              required
            />
          </label>

          <button type="submit">Save</button>
        </form>
      ) : (
        <div className="profile-details">
          <h1>Hi, {userDetails.name}</h1>

          <p>
            <b>Email:</b> {userDetails.email}
          </p>

          <button onClick={handleEdit}>Edit</button>

          <span
            style={{
              color: 'green',
              height: '.5cm',
              display: 'block',
              fontStyle: 'italic',
              fontSize: '12px'
            }}
          >
            {changed}
          </span>
        </div>
      )}
    </div>
  );
};

export default Profile;