import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, getErrorMessage } from "../config";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // quick checks in the browser (the backend checks again, never trust only the frontend)
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill all the fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and confirm password do not match");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/user/signup`,
        method: "POST",
        data: { name, email, password, confirmPassword },
      });

      localStorage.setItem("token", result.data.result.token);
      localStorage.setItem("user", JSON.stringify(result.data.result.user));
      navigate("/dashboard");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>Create account</h2>
      {error && <p className="error">{error}</p>}

      <label htmlFor="name">Full name</label>
      <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} />

      <label htmlFor="email">Email</label>
      <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="password">Password</label>
      <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} />

      <label htmlFor="confirmPassword">Confirm password</label>
      <input
        type="password"
        id="confirmPassword"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      <button type="submit">Signup</button>
      <p className="switch-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </form>
  );
};

export default Signup;
