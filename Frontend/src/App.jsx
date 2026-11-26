import Navbar from "../Navbar";
import NavRoute from "../NavRoute";
import Footer from "./component/Footer";
import "./App.css";

const App = () => {
  return (
    <div>
      <Navbar />
      <div className="page">
        <NavRoute />
      </div>
      <Footer />
    </div>
  );
};

export default App;
