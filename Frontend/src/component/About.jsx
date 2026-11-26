import { Link } from "react-router-dom";

const About = () => {
  return (
    <div>
      <h2>About SplitMate</h2>

      <div className="card">
        <h3>Why we made it</h3>
        <p>
          Sharing costs with friends is easy until someone forgets who paid for the taxi, the groceries or the hotel.
          SplitMate keeps one clear record, so nobody needs to argue or do maths on a phone calculator.
        </p>
      </div>

      <div className="card">
        <h3>What makes it reliable</h3>
        <ul>
          <li>
            Money is saved as whole <b>paisa</b> numbers, so there are no strange decimal errors like 0.1 + 0.2.
          </li>
          <li>Balances are calculated from all expenses and settlements every time, they are never typed in by hand.</li>
          <li>Only members of a group can see or change that group's data.</li>
          <li>Passwords are hashed with bcrypt and logins use JWT tokens.</li>
        </ul>
      </div>

      <div className="card">
        <h3>Built with</h3>
        <div className="tags">
          <span className="tag">MongoDB</span>
          <span className="tag">Express</span>
          <span className="tag">React</span>
          <span className="tag">Node.js</span>
          <span className="tag">JWT</span>
          <span className="tag">Axios</span>
        </div>
        <p className="muted">SplitMate is a MERN stack learning project.</p>
      </div>

      <p className="center">
        Questions? Visit the <Link to="/help">Help page</Link> or <Link to="/contact">contact us</Link>.
      </p>
    </div>
  );
};

export default About;
