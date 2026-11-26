import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, getErrorMessage } from "../config";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/user/login`,
        method: "POST",
        data: { email: email, password: password },
      });

      // keep the token and user so the other pages can use them
      localStorage.setItem("token", result.data.result.token);
      localStorage.setItem("user", JSON.stringify(result.data.result.user));
      navigate("/dashboard");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}

      <label htmlFor="email">Email</label>
      <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="password">Password</label>
      <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} />

      <button type="submit">Login</button>
      <p className="switch-text">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </form>
  );
};

export default Login;
