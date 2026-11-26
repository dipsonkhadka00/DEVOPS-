import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage } from "../config";

const ReadExpense = ({ groupId, refresh, onChange }) => {
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState("All"); // simple filter
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const getData = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/expense/group/${groupId}`,
        method: "GET",
        headers: authHeader(),
      });
      setExpenses(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, [groupId, refresh]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense? Balances will change.")) return;
    setError("");
    try {
      await axios({
        url: `${API_URL}/expense/${id}`,
        method: "DELETE",
        headers: authHeader(),
      });
      onChange(); // tell GroupDetails to refresh everything
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const shown = expenses.filter((e) => category === "All" || e.category === category);

  return (
    <div className="card">
      <div className="row-between">
        <h3>Expense history</h3>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          <option>Food</option>
          <option>Transportation</option>
          <option>Accommodation</option>
          <option>Shopping</option>
          <option>Entertainment</option>
          <option>Other</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {shown.length === 0 && <p className="muted">No expenses to show.</p>}

      {shown.map((expense) => {
        return (
          <div key={expense._id} className="list-item">
            <div>
              <b>{expense.title}</b> <span className="tag">{expense.category}</span>
              <p className="muted">
                {expense.paidBy?.name} paid {formatMoney(expense.amount)} on {formatDate(expense.expenseDate)}
              </p>
            </div>
            <div>
              <button className="small-button" onClick={() => navigate(`/expense/${expense._id}`)}>
                View
              </button>
              <button className="small-button" onClick={() => navigate(`/expense/${expense._id}/edit`)}>
                Edit
              </button>
              <button className="small-button danger" onClick={() => handleDelete(expense._id)}>
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReadExpense;
