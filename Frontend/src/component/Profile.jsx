import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeader, formatDate, getErrorMessage } from "../config";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const navigate = useNavigate();

  const getProfile = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/user/me`,
        method: "GET",
        headers: authHeader(),
      });
      setProfile(result.data.result);
      setName(result.data.result.name);
    } catch (error) {
      setNameError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    setNameError("");
    setNameSuccess("");

    if (!name.trim()) {
      setNameError("Name cannot be empty");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/user/me`,
        method: "PATCH",
        headers: authHeader(),
        data: { name: name },
      });
      // the navbar reads the name from localStorage, so we save the new user there
      localStorage.setItem("user", JSON.stringify(result.data.result));
      setNameSuccess(result.data.message);
      // going to the same page with new state makes the navbar draw again (so "Hi, name" changes now)
      navigate("/profile", { state: { time: Date.now() } });
    } catch (error) {
      setNameError(getErrorMessage(error));
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill all three password boxes");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/user/password`,
        method: "PATCH",
        headers: authHeader(),
        data: { oldPassword: oldPassword, newPassword: newPassword, confirmPassword: confirmPassword },
      });
      setPasswordSuccess(result.data.message);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    }
  };

  if (!profile) {
    return <p className="muted">Loading profile...</p>;
  }

  return (
    <div>
      <h2>My Profile</h2>

      <div className="card">
        <div className="avatar">{profile.name.charAt(0).toUpperCase()}</div>
        <p>
          <b>{profile.name}</b>
        </p>
        <p className="muted">{profile.email}</p>
        <p className="muted">
          Member since {formatDate(profile.createdAt)} · {profile.groupCount} group(s)
        </p>
      </div>

      <form className="card" onSubmit={handleNameSubmit}>
        <h3>Change name</h3>
        {nameError && <p className="error">{nameError}</p>}
        {nameSuccess && <p className="success">{nameSuccess}</p>}

        <label htmlFor="name">Full name</label>
        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit">Save name</button>
      </form>

      <form className="card" onSubmit={handlePasswordSubmit}>
        <h3>Change password</h3>
        {passwordError && <p className="error">{passwordError}</p>}
        {passwordSuccess && <p className="success">{passwordSuccess}</p>}

        <label htmlFor="oldPassword">Old password</label>
        <input type="password" id="oldPassword" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />

        <label htmlFor="newPassword">New password</label>
        <input type="password" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />

        <label htmlFor="confirmPassword">Confirm new password</label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button type="submit">Change password</button>
      </form>
    </div>
  );
};

export default Profile;
