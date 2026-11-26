import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL, authHeader, formatMoney, getErrorMessage, getUser } from "../config";

// This one form is used for adding AND editing an expense.
//   /group/:groupId/add-expense  -> add   (URL has groupId)
//   /expense/:id/edit            -> edit  (URL has the expense id)
const CreateExpense = () => {
  const params = useParams();
  const navigate = useNavigate();
  const user = getUser();
  const isEdit = Boolean(params.id);

  const [groupId, setGroupId] = useState(params.groupId || "");
  const [members, setMembers] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [paidBy, setPaidBy] = useState("");
  const [splitBetween, setSplitBetween] = useState([]); // list of member ids
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      let currentGroupId = params.groupId;

      if (isEdit) {
        // editing: get the old expense and fill the form with it
        const expenseResult = await axios({
          url: `${API_URL}/expense/${params.id}`,
          method: "GET",
          headers: authHeader(),
        });
        const old = expenseResult.data.result;
        currentGroupId = old.groupId;
        setTitle(old.title);
        setAmount((old.amount / 100).toFixed(2)); // paisa -> rupees
        setCategory(old.category);
        setPaidBy(old.paidBy._id);
        setSplitBetween(old.splitBetween.map((u) => u._id));
        setExpenseDate(old.expenseDate.slice(0, 10));
        setDescription(old.description || "");
      }

      setGroupId(currentGroupId);
      const groupResult = await axios({
        url: `${API_URL}/group/${currentGroupId}`,
        method: "GET",
        headers: authHeader(),
      });
      const groupMembers = groupResult.data.result.members;
      setMembers(groupMembers);

      if (!isEdit) {
        setPaidBy(user.id); // by default I paid
        setSplitBetween(groupMembers.map((m) => m._id)); // by default everybody shares
      }
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // tick / untick a member
  const handleCheck = (memberId) => {
    if (splitBetween.includes(memberId)) {
      setSplitBetween(splitBetween.filter((id) => id !== memberId));
    } else {
      setSplitBetween([...splitBetween, memberId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Please enter a title");
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      return setError("Amount must be greater than zero (max 2 decimals)");
    }
    if (splitBetween.length === 0) return setError("Choose at least one member to split with");

    const data = {
      groupId: groupId,
      title: title,
      amount: amount, // rupees, the backend changes it to paisa
      category: category,
      paidBy: paidBy,
      splitBetween: splitBetween,
      description: description,
      expenseDate: expenseDate,
    };

    try {
      await axios({
        url: isEdit ? `${API_URL}/expense/${params.id}` : `${API_URL}/expense`,
        method: isEdit ? "PATCH" : "POST",
        headers: authHeader(),
        data: data,
      });
      navigate(`/group/${groupId}`);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  // ---- live preview of the equal split (same maths as the backend) ----
  const totalPaisa = /^\d+(\.\d{1,2})?$/.test(amount) ? Math.round(Number(amount) * 100) : 0;
  const people = splitBetween.length;
  let preview = "";
  if (totalPaisa > 0 && people > 0) {
    preview = `${formatMoney(totalPaisa)} ÷ ${people} = ${formatMoney(Math.floor(totalPaisa / people))} each`;
    const leftover = totalPaisa % people;
    if (leftover > 0) {
      preview += ` (+ ${leftover} extra paisa shared one by one)`;
    }
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>{isEdit ? "Edit Expense" : "Add Expense"}</h2>
      {error && <p className="error">{error}</p>}

      <label htmlFor="title">Title</label>
      <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} />

      <label htmlFor="amount">Amount (NPR)</label>
      <input type="text" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} />

      <label htmlFor="category">Category</label>
      <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>Food</option>
        <option>Transportation</option>
        <option>Accommodation</option>
        <option>Shopping</option>
        <option>Entertainment</option>
        <option>Other</option>
      </select>

      <label htmlFor="paidBy">Paid by</label>
      <select id="paidBy" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        {members.map((member) => {
          return (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          );
        })}
      </select>

      <label>Split equally between</label>
      <div className="checks">
        {members.map((member) => {
          return (
            <label key={member._id} className="check-item">
              <input
                type="checkbox"
                checked={splitBetween.includes(member._id)}
                onChange={() => handleCheck(member._id)}
              />
              {member.name}
            </label>
          );
        })}
      </div>
      {preview && <p className="preview">{preview}</p>}

      <label htmlFor="expenseDate">Date</label>
      <input type="date" id="expenseDate" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />

      <label htmlFor="description">Description (optional)</label>
      <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} />

      <button type="submit">{isEdit ? "Update" : "Save expense"}</button>
    </form>
  );
};

export default CreateExpense;
