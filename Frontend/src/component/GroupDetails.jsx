import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL, authHeader, getErrorMessage, getUser } from "../config";
import Balance from "./Balance";
import ReadExpense from "./ReadExpense";
import Settlement from "./Settlement";

const GroupDetails = () => {
  const params = useParams();
  const id = params.id;
  const navigate = useNavigate();
  const user = getUser();

  const [group, setGroup] = useState(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // refresh is just a number. When it changes, the child components load their data again.
  const [refresh, setRefresh] = useState(0);

  const getGroup = async () => {
    try {
      const result = await axios({
        url: `${API_URL}/group/${id}`,
        method: "GET",
        headers: authHeader(),
      });
      setGroup(result.data.result);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  useEffect(() => {
    getGroup();
  }, [id, refresh]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const result = await axios({
        url: `${API_URL}/group/${id}/members`,
        method: "POST",
        headers: authHeader(),
        data: { email: email },
      });
      setMessage(result.data.message);
      setEmail("");
      setRefresh(refresh + 1);
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const handleLeave = async () => {
    if (!window.confirm("Do you really want to leave this group?")) return;
    try {
      await axios({
        url: `${API_URL}/group/${id}/leave`,
        method: "POST",
        headers: authHeader(),
      });
      navigate("/dashboard");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  // children call this when something changed (expense deleted, settlement added ...)
  const handleChange = () => {
    setRefresh(refresh + 1);
  };

  if (!group) {
    return <div>{error ? <p className="error">{error}</p> : <p>Loading...</p>}</div>;
  }

  const isOwner = group.createdBy._id === user.id;

  return (
    <div>
      <div className="row-between">
        <div>
          <h2>{group.name}</h2>
          <p className="muted">{group.description}</p>
        </div>
        <button onClick={() => navigate(`/group/${id}/add-expense`)}>+ Add Expense</button>
      </div>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div className="card">
        <h3>Members</h3>
        {group.members.map((member) => {
          return (
            <div key={member._id} className="list-item">
              <span>
                {member.name} {member._id === user.id && "(You)"}
                {member._id === group.createdBy._id && <span className="tag">Owner</span>}
              </span>
              <span className="muted">{member.email}</span>
            </div>
          );
        })}

        {isOwner && (
          <form className="inline-form" onSubmit={handleAddMember}>
            <input
              type="email"
              placeholder="Registered user's email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">Add member</button>
          </form>
        )}
        {!isOwner && (
          <button className="danger small-button" onClick={handleLeave}>
            Leave group
          </button>
        )}
      </div>

      <Balance groupId={id} refresh={refresh} />
      <ReadExpense groupId={id} refresh={refresh} onChange={handleChange} />
      <Settlement groupId={id} members={group.members} refresh={refresh} onChange={handleChange} />
    </div>
  );
};

export default GroupDetails;
