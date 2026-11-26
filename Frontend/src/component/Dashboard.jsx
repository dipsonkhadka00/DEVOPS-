import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage, getUser } from "../config";
import ReadGroup from "./ReadGroup";

const Dashboard = () => {
  const [groups, setGroups] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = getUser();

  const getData = async () => {
    try {
      const groupResult = await axios({
        url: `${API_URL}/group`,
        method: "GET",
        headers: authHeader(),
      });
      setGroups(groupResult.data.result);

      const recentResult = await axios({
        url: `${API_URL}/expense/recent`,
        method: "GET",
        headers: authHeader(),
      });
      setRecent(recentResult.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // add the total of every group
  let allTotal = 0;
  groups.forEach((group) => {
    allTotal += group.totalExpense;
  });

  return (
    <div>
      <div className="row-between">
        <h2>Welcome, {user?.name}!</h2>
        <button onClick={() => navigate("/create-group")}>+ Create Group</button>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="card">
        <p className="muted">Total expenses across your groups</p>
        <h1>{formatMoney(allTotal)}</h1>
      </div>

      <h3>My Groups</h3>
      <ReadGroup groups={groups} />

      <h3>Recent activity</h3>
      <div className="card">
        {recent.length === 0 && <p className="muted">No expenses yet.</p>}
        {recent.map((expense) => {
          return (
            <div key={expense._id} className="list-item">
              <span>
                <b>{expense.paidBy?.name}</b> paid {formatMoney(expense.amount)} for {expense.title}
                <span className="muted"> in {expense.groupId?.name}</span>
              </span>
              <span className="muted">{formatDate(expense.createdAt)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
