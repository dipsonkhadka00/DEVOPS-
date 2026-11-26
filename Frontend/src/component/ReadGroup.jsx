import { useNavigate } from "react-router-dom";
import { formatMoney } from "../config";

// props: the Dashboard sends us the groups, we only have to show them
const ReadGroup = ({ groups }) => {
  const navigate = useNavigate();

  if (groups.length === 0) {
    return <p className="muted">You are not in any group yet. Create your first one!</p>;
  }

  return (
    <div className="grid">
      {groups.map((group) => {
        return (
          <div key={group._id} className="card clickable" onClick={() => navigate(`/group/${group._id}`)}>
            <h3>{group.name}</h3>
            <p className="muted">{group.description || "No description"}</p>
            <p>{group.members.length} members</p>
            <p>
              <b>{formatMoney(group.totalExpense)}</b> spent
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default ReadGroup;
