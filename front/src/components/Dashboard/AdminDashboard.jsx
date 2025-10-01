import React, { useEffect, useState } from "react";
import API from "../../services/api";
import AdminChat from "../Chat/AdminChat";
import Avatar from "../common/Avatar";

export default function AdminDashboard({ token, user }) {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);

  // Fetch all users (except admin itself)
  useEffect(() => {
    (async () => {
      try {
        const res = await API.get("/admins/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data) {
          const onlyUsers = res.data.filter((u) => u.role === "user");
          setUsers(onlyUsers);
          if (!activeUser && onlyUsers.length > 0) {
            setActiveUser(onlyUsers[0]);
          }
        }
      } catch (err) {
        console.error("Error fetching users:", err?.message || err);
      }
    })();
  }, [token]);

  return (
    <div className="chat-shell">
      <div className="header-bar header-admin">
        <div className="header-meta">
          <Avatar name={user?.name} src={user?.profilePicture} size={36} />
          <div>
            <div className="header-title">{user?.name || "Admin"}</div>
            <div className="subtle">Administrator</div>
          </div>
        </div>
      </div>

      <div className="row g-0">
        <div className="col-md-3 sidebar">
          <h5 className="mb-3">Users</h5>
          {users.map((u) => (
            <div
              key={u._id}
              className={`user-item ${activeUser && activeUser._id === u._id ? "active" : ""}`}
              onClick={() => setActiveUser(u)}
            >
              <Avatar name={u.name} src={u.profilePicture} size={28} />
              <span className="name-strong">{u.name}</span>
            </div>
          ))}
        </div>

        <div className="col-md-9">
          {!activeUser ? (
            <div className="d-flex justify-content-center align-items-center h-100 text-muted p-4">
              <p>Select a user to start chatting</p>
            </div>
          ) : (
            <AdminChat admin={user} activeUser={activeUser} />
          )}
        </div>
      </div>
    </div>
  );
}
