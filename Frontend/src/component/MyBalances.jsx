import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_URL, authHeader, formatMoney, getErrorMessage, getUser } from "../config";

// my balance in every group, all in one page
const MyBalances = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const user = getUser();

  const getSummary = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/user/summary`,
        method: "GET",
        headers: authHeader(),
      });
      setSummary(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getSummary();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!summary) return <p className="muted">Loading...</p>;

  const net = summary.totalOwedToMe - summary.totalIOwe;

  return (
    <div>
      <h2>My Balances</h2>

      <div className="grid">
        <div className="card">
          <p className="muted">You are owed</p>
          <h2 className="positive">{formatMoney(summary.totalOwedToMe)}</h2>
        </div>
        <div className="card">
          <p className="muted">You owe</p>
          <h2 className="negative">{formatMoney(summary.totalIOwe)}</h2>
        </div>
        <div className="card">
          <p className="muted">Net</p>
          <h2 className={net >= 0 ? "positive" : "negative"}>{formatMoney(net)}</h2>
        </div>
      </div>

      <h3>Group by group</h3>
      <div className="card">
        {summary.groups.length === 0 && <p className="muted">You are not in any group yet.</p>}
        {summary.groups.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th>I paid</th>
                <th>My share</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {summary.groups.map((group) => {
                return (
                  <tr key={group.groupId}>
                    <td>
                      <Link to={`/group/${group.groupId}`}>{group.groupName}</Link>
                    </td>
                    <td>{formatMoney(group.paid)}</td>
                    <td>{formatMoney(group.share)}</td>
                    <td className={group.balance >= 0 ? "positive" : "negative"}>{formatMoney(group.balance)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <h3>What I should do</h3>
      <div className="card">
        {summary.payments.length === 0 && <p className="muted">You are all settled up. 🎉</p>}
        {summary.payments.map((payment, index) => {
          const iPay = payment.from === user?.id; // true when I am the one who must pay
          return (
            <div key={index} className="list-item">
              <span>
                {iPay ? (
                  <span>
                    You pay <b>{payment.toName}</b>
                  </span>
                ) : (
                  <span>
                    <b>{payment.fromName}</b> pays you
                  </span>
                )}
                <span className="muted"> in {payment.groupName}</span>
              </span>
              <span className={iPay ? "negative" : "positive"}>{formatMoney(payment.amount)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyBalances;
