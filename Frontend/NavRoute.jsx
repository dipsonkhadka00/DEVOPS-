import { Route, Routes } from "react-router-dom";
import Home from "./src/component/Home";
import About from "./src/component/About";
import Help from "./src/component/Help";
import Contact from "./src/component/Contact";
import NotFound from "./src/component/NotFound";
import Login from "./src/component/Login";
import Signup from "./src/component/Signup";
import Dashboard from "./src/component/Dashboard";
import CreateGroup from "./src/component/CreateGroup";
import GroupDetails from "./src/component/GroupDetails";
import CreateExpense from "./src/component/CreateExpense";
import ReadSpecificExpense from "./src/component/ReadSpecificExpense";
import Activity from "./src/component/Activity";
import MyBalances from "./src/component/MyBalances";
import Payments from "./src/component/Payments";
import Profile from "./src/component/Profile";
import ProtectedRoute from "./src/component/ProtectedRoute";

const NavRoute = () => {
  return (
    <div>
      <Routes>
        {/* public pages, anyone can open them */}
        <Route path="/" element={<Home />}></Route>
        <Route path="/about" element={<About />}></Route>
        <Route path="/help" element={<Help />}></Route>
        <Route path="/contact" element={<Contact />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/signup" element={<Signup />}></Route>

        {/* everything below needs login, ProtectedRoute checks it */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}></Route>
        <Route path="/activity" element={<ProtectedRoute><Activity /></ProtectedRoute>}></Route>
        <Route path="/my-balances" element={<ProtectedRoute><MyBalances /></ProtectedRoute>}></Route>
        <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>}></Route>
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>}></Route>
        <Route path="/create-group" element={<ProtectedRoute><CreateGroup /></ProtectedRoute>}></Route>
        <Route path="/group/:id" element={<ProtectedRoute><GroupDetails /></ProtectedRoute>}></Route>
        <Route path="/group/:groupId/add-expense" element={<ProtectedRoute><CreateExpense /></ProtectedRoute>}></Route>
        <Route path="/expense/:id" element={<ProtectedRoute><ReadSpecificExpense /></ProtectedRoute>}></Route>
        {/* same form as add expense, it fills itself because the URL has an expense id */}
        <Route path="/expense/:id/edit" element={<ProtectedRoute><CreateExpense /></ProtectedRoute>}></Route>

        {/* path="*" matches every URL that no route above matched */}
        <Route path="*" element={<NotFound />}></Route>
      </Routes>
    </div>
  );
};

export default NavRoute;
