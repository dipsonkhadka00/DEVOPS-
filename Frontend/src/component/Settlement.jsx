import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage, getUser } from "../config";

// props: members (for the dropdowns), refresh + onChange (to talk with GroupDetails)
const Settlement = ({ groupId, members, refresh, onChange }) => {
  const user = getUser();
  const [settlements, setSettlements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [paidBy, setPaidBy] = useState(user.id);
  const [paidTo, setPaidTo] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const getData = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/settlement/group/${groupId}`,
        method: "GET",
        headers: authHeader(),
      });
      setSettlements(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, [groupId, refresh]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!paidTo) return setError("Choose who received the money");
    if (paidBy === paidTo) return setError("Payer and receiver must be different");
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      return setError("Amount must be greater than zero (max 2 decimals)");
    }

    try {
      await axios({
        url: `${API_URL}/settlement`,
        method: "POST",
        headers: authHeader(),
        data: { groupId, paidBy, paidTo, amount },
      });
      setAmount("");
      setPaidTo("");
      setShowForm(false);
      onChange(); // balances must update
    } catch (error) {
      setError(getErrorMessage(error)); // e.g. "Amount is too high ..."
    }
  };

  return (
    <div className="card">
      <div className="row-between">
        <h3>Settlements</h3>
        <button className="small-button" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Record Settlement"}
        </button>
      </div>

      {showForm && (
        <form className="settle-form" onSubmit={handleSubmit}>
          <label htmlFor="paidBy">Paid by</label>
          <select id="paidBy" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <label htmlFor="paidTo">Paid to</label>
          <select id="paidTo" value={paidTo} onChange={(e) => setPaidTo(e.target.value)}>
            <option value="">-- choose --</option>
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <label htmlFor="amount">Amount (NPR)</label>
          <input type="text" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} />

          <button type="submit">Save settlement</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}

      {settlements.length === 0 && <p className="muted">No settlements yet.</p>}
      {settlements.map((s) => {
        return (
          <div key={s._id} className="list-item">
            <span>
              <b>{s.paidBy?.name}</b> paid <b>{s.paidTo?.name}</b> {formatMoney(s.amount)}
            </span>
            <span className="muted">{formatDate(s.createdAt)}</span>
          </div>
        );
      })}
    </div>
  );
};

export default Settlement;
