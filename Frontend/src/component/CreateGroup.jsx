import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL, authHeader, getErrorMessage } from "../config";

const CreateGroup = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter a group name");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/group`,
        method: "POST",
        headers: authHeader(),
        data: { name: name, description: description },
      });
      navigate(`/group/${result.data.result._id}`); // open the new group
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>Create Group</h2>
      {error && <p className="error">{error}</p>}

      <label htmlFor="name">Group name</label>
      <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} />

      <label htmlFor="description">Description (optional)</label>
      <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} />

      <button type="submit">Create</button>
    </form>
  );
};

export default CreateGroup;
