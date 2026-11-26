import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, authHeader, formatMoney, getErrorMessage } from "../config";

const Balance = ({ groupId, refresh }) => {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");

  const getData = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/group/${groupId}/balances`,
        method: "GET",
        headers: authHeader(),
      });
      setInfo(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, [groupId, refresh]); // runs again when "refresh" changes

  if (error) return <p className="error">{error}</p>;
  if (!info) return <p>Loading balances...</p>;

  return (
    <div className="card">
      <div className="row-between">
        <h3>Balances</h3>
        <span>
          Total group expenses: <b>{formatMoney(info.totalExpense)}</b>
        </span>
      </div>

      <table>
        <thead>
          <tr>
            <th>Member</th>
            <th>Total paid</th>
            <th>Total share</th>
            <th>Settled</th>
            <th>Balance</th>
          </tr>
        </thead>
        <tbody>
          {info.balances.map((person) => {
            // settled = money already paid back (positive) or received (negative)
            const settled = person.sent - person.received;
            return (
              <tr key={person.userId}>
                <td>{person.name}</td>
                <td>{formatMoney(person.paid)}</td>
                <td>{formatMoney(person.share)}</td>
                <td>{formatMoney(settled)}</td>
                <td>
                  {person.balance > 0 && <span className="positive">Gets {formatMoney(person.balance)}</span>}
                  {person.balance < 0 && <span className="negative">Owes {formatMoney(-person.balance)}</span>}
                  {person.balance === 0 && <span className="muted">All settled</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {info.payments.length > 0 && (
        <div>
          <h4>Suggested payments</h4>
          {info.payments.map((payment, i) => {
            return (
              <p key={i}>
                <b>{payment.fromName}</b> pays <b>{payment.toName}</b> {formatMoney(payment.amount)}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Balance;
