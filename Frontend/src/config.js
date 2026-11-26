// Small helpers used by many components, so we do not repeat them everywhere.

// backend address (change it in .env when you deploy)
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// the token was saved in localStorage at login. Protected APIs need it in the headers.
export const authHeader = () => {
  return { Authorization: `Bearer ${localStorage.getItem("token")}` };
};

// the logged in user {id, name, email} saved at login
export const getUser = () => {
  return JSON.parse(localStorage.getItem("user"));
};

// backend sends money in PAISA (whole number). 100000 -> "NPR 1,000.00"
export const formatMoney = (paisa) => {
  const rupees = paisa / 100;
  return "NPR " + rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// "2026-11-10T00:00:00.000Z" -> "10 Nov 2026"
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

// pick the message our backend sent, or a default one
export const getErrorMessage = (error) => {
  return error.response?.data?.message || "Something went wrong, is the backend running?";
};
