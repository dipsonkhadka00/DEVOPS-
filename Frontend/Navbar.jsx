import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { getUser } from "./src/config";

const Navbar = () => {
  const navigate = useNavigate();
  useLocation(); // makes the navbar draw again every time the page changes (so login/logout shows instantly)

  const token = localStorage.getItem("token");
  const user = getUser();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="navbar">
      <NavLink to={"/"} className="logo">
        SplitMate
      </NavLink>
      {token ? (
        <div className="nav-links">
          <NavLink to={"/dashboard"}>Dashboard</NavLink>
          <NavLink to={"/activity"}>Activity</NavLink>
          <NavLink to={"/my-balances"}>My Balances</NavLink>
          <NavLink to={"/payments"}>Payments</NavLink>
          <NavLink to={"/profile"}>Hi, {user?.name}</NavLink>
          <button className="small-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      ) : (
        <div className="nav-links">
          <NavLink to={"/"}>Home</NavLink>
          <NavLink to={"/about"}>About</NavLink>
          <NavLink to={"/help"}>Help</NavLink>
          <NavLink to={"/contact"}>Contact</NavLink>
          <NavLink to={"/login"}>Login</NavLink>
          <NavLink to={"/signup"}>Signup</NavLink>
        </div>
      )}
    </div>
  );
};

export default Navbar;
