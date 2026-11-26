import { useState } from "react";
import axios from "axios";
import { API_URL, getErrorMessage, getUser } from "../config";

const Contact = () => {
  const user = getUser(); // null when nobody is logged in
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("General");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill name, email and message");
      return;
    }

    try {
      const result = await axios({
        url: `${API_URL}/contact`,
        method: "POST",
        data: { name: name, email: email, subject: subject, message: message },
      });
      setSuccess(result.data.message);
      setMessage(""); // clear the box so the same message is not sent twice
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleSubmit}>
      <h2>Contact us</h2>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <label htmlFor="name">Name</label>
      <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} />

      <label htmlFor="email">Email</label>
      <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="subject">Subject</label>
      <select id="subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
        <option>General</option>
        <option>Bug report</option>
        <option>Feature idea</option>
        <option>Account problem</option>
      </select>

      <label htmlFor="message">Message</label>
      <textarea id="message" rows="5" value={message} onChange={(e) => setMessage(e.target.value)}></textarea>

      <button type="submit">Send message</button>
    </form>
  );
};

export default Contact;
