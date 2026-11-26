import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL, authHeader, formatDate, formatMoney, getErrorMessage } from "../config";

const ReadSpecificExpense = () => {
  const [expense, setExpense] = useState();
  const [error, setError] = useState("");
  const params = useParams();
  const navigate = useNavigate();

  const getData = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/expense/${params.id}`,
        method: "GET",
        headers: authHeader(),
      });
      setExpense(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getData();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!expense) return <p>Loading...</p>;

  // find the name of a user from the splitBetween list
  const nameOf = (userId) => {
    const person = expense.splitBetween.find((u) => u._id === userId);
    return person ? person.name : "";
  };

  return (
    <div className="card auth-card">
      <h2>{expense.title}</h2>
      <p>Category: {expense.category}</p>
      <p>Amount: <b>{formatMoney(expense.amount)}</b></p>
      <p>Paid by: {expense.paidBy?.name}</p>
      <p>Date: {formatDate(expense.expenseDate)}</p>
      {expense.description && <p>Note: {expense.description}</p>}

      <h4>Equal split</h4>
      {expense.shares.map((item) => {
        return (
          <div key={item.userId} className="list-item">
            <span>{nameOf(item.userId)}</span>
            <span>{formatMoney(item.share)}</span>
          </div>
        );
      })}

      <button onClick={() => navigate(`/group/${expense.groupId}`)}>Back to group</button>
    </div>
  );
};

export default ReadSpecificExpense;
