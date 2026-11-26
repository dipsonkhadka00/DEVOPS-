import { Link } from "react-router-dom";

// public landing page, the first thing a new visitor sees
const Home = () => {
  const token = localStorage.getItem("token"); // logged in or not decides which buttons we show

  return (
    <div>
      <div className="hero">
        <h1>Split expenses, not friendships</h1>
        <p>
          SplitMate keeps track of who paid what in your flat, trip or friend group, and tells everyone exactly who owes
          whom.
        </p>
        {token ? (
          <Link to="/dashboard" className="button-link">
            Go to Dashboard
          </Link>
        ) : (
          <div className="hero-buttons">
            <Link to="/signup" className="button-link">
              Get started free
            </Link>
            <Link to="/login" className="button-link outline">
              Login
            </Link>
          </div>
        )}
      </div>

      <h2 className="center">Everything you need</h2>
      <div className="grid">
        <div className="card">
          <h3>👥 Groups</h3>
          <p className="muted">Make a group for every flat, trip or event and add your friends by email.</p>
        </div>
        <div className="card">
          <h3>🧾 Equal split</h3>
          <p className="muted">Add an expense, choose who shared it, and the share of each person is calculated.</p>
        </div>
        <div className="card">
          <h3>⚖️ Live balances</h3>
          <p className="muted">See who should receive money and who should pay, always up to date.</p>
        </div>
        <div className="card">
          <h3>✅ Settle up</h3>
          <p className="muted">Record a payment between two friends and the balance fixes itself.</p>
        </div>
      </div>

      <h2 className="center">How it works</h2>
      <div className="steps">
        <div className="card step">
          <span className="step-number">1</span>
          <h3>Create a group</h3>
          <p className="muted">Sign up, create a group and add the people who share the costs.</p>
        </div>
        <div className="card step">
          <span className="step-number">2</span>
          <h3>Add expenses</h3>
          <p className="muted">Whoever pays adds the bill. SplitMate divides it between the chosen members.</p>
        </div>
        <div className="card step">
          <span className="step-number">3</span>
          <h3>Settle up</h3>
          <p className="muted">Pay each other back and record it. When all balances are zero, you are done.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
