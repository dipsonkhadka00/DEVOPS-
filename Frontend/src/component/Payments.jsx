import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage, getUser } from "../config";

// every settlement I sent or received, in all my groups
const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [tab, setTab] = useState("all"); // all, sent or received
  const [error, setError] = useState("");
  const user = getUser();

  const getPayments = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/settlement/mine`,
        method: "GET",
        headers: authHeader(),
      });
      setPayments(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getPayments();
  }, []);

  // totals of money I sent and money I received
  let totalSent = 0;
  let totalReceived = 0;
  payments.forEach((payment) => {
    if (payment.paidBy?._id === user?.id) totalSent += payment.amount;
    if (payment.paidTo?._id === user?.id) totalReceived += payment.amount;
  });

  const shown = payments.filter((payment) => {
    if (tab === "sent") return payment.paidBy?._id === user?.id;
    if (tab === "received") return payment.paidTo?._id === user?.id;
    return true;
  });

  return (
    <div>
      <h2>My Payments</h2>
      {error && <p className="error">{error}</p>}

      <div className="grid">
        <div className="card">
          <p className="muted">Total I paid back</p>
          <h2 className="negative">{formatMoney(totalSent)}</h2>
        </div>
        <div className="card">
          <p className="muted">Total I received</p>
          <h2 className="positive">{formatMoney(totalReceived)}</h2>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === "all" ? "tab active" : "tab"} onClick={() => setTab("all")}>
          All
        </button>
        <button className={tab === "sent" ? "tab active" : "tab"} onClick={() => setTab("sent")}>
          Sent
        </button>
        <button className={tab === "received" ? "tab active" : "tab"} onClick={() => setTab("received")}>
          Received
        </button>
      </div>

      <div className="card">
        {shown.length === 0 && <p className="muted">No payments here yet.</p>}
        {shown.map((payment) => {
          const iSent = payment.paidBy?._id === user?.id;
          return (
            <div key={payment._id} className="list-item">
              <span>
                <b>{iSent ? "You" : payment.paidBy?.name}</b> paid <b>{iSent ? payment.paidTo?.name : "you"}</b>
                <span className="muted"> in {payment.groupId?.name}</span>
              </span>
              <span>
                <span className={iSent ? "negative" : "positive"}>{formatMoney(payment.amount)}</span>
                <span className="muted"> · {formatDate(payment.createdAt)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Payments;
