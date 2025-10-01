import React from "react";
import UserChat from "../Chat/UserChat";
import Avatar from "../common/Avatar";

export default function UserDashboard({ token, user }) {
  return (
    <div className="chat-shell">
      <div className="header-bar header-user">
        <div className="header-meta">
          <Avatar name={user?.name || "User"} src={user?.profilePicture} size={36} />
          <div>
            <div className="header-title">{user?.name || "User"}</div>
            <div className="subtle">You</div>
          </div>
        </div>
      </div>
      <UserChat user={user} />
    </div>
  );
}
