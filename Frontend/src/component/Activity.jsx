import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage } from "../config";

// every expense of every group, with filters
const Activity = () => {
  const [expenses, setExpenses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupFilter, setGroupFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const getData = async () => {
    try {
      const expenseResult = await axios({
        url: `${API_URL}/expense/all`,
        method: "GET",
        headers: authHeader(),
      });
      setExpenses(expenseResult.data.result);

      const groupResult = await axios({
        url: `${API_URL}/group`,
        method: "GET",
        headers: authHeader(),
      });
      setGroups(groupResult.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // keep only the expenses that match all three filters
  const shown = expenses.filter((expense) => {
    if (groupFilter !== "all" && expense.groupId?._id !== groupFilter) return false;
    if (categoryFilter !== "all" && expense.category !== categoryFilter) return false;
    if (search && !expense.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  let shownTotal = 0;
  shown.forEach((expense) => {
    shownTotal += expense.amount;
  });

  return (
    <div>
      <h2>All Activity</h2>
      {error && <p className="error">{error}</p>}

      <div className="card">
        <div className="filters">
          <div>
            <label htmlFor="search">Search title</label>
            <input type="text" id="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label htmlFor="group">Group</label>
            <select id="group" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
              <option value="all">All groups</option>
              {groups.map((group) => {
                return (
                  <option key={group._id} value={group._id}>
                    {group.name}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All categories</option>
              <option>Food</option>
              <option>Transportation</option>
              <option>Accommodation</option>
              <option>Shopping</option>
              <option>Entertainment</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        <p className="muted">
          {shown.length} expense(s), total <b>{formatMoney(shownTotal)}</b>
        </p>
      </div>

      <div className="card">
        {shown.length === 0 && <p className="muted">No expenses found.</p>}
        {shown.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Group</th>
                <th>Category</th>
                <th>Paid by</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((expense) => {
                return (
                  <tr key={expense._id} className="clickable" onClick={() => navigate(`/expense/${expense._id}`)}>
                    <td>{formatDate(expense.expenseDate)}</td>
                    <td>{expense.title}</td>
                    <td>{expense.groupId?.name}</td>
                    <td>{expense.category}</td>
                    <td>{expense.paidBy?.name}</td>
                    <td>{formatMoney(expense.amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Activity;
