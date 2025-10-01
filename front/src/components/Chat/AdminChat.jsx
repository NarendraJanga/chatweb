// ui/src/components/AdminChat.jsx
import React, { useState, useEffect, useRef } from "react";
import API from "../../services/api";
import Avatar from "../common/Avatar";
import { getSocket, joinRoom } from "../../services/socketService";

export default function AdminChat({ admin, activeUser: propActiveUser }) {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(propActiveUser || null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const messagesEndRef = useRef(null);
  const [userTyping, setUserTyping] = useState(false);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    if (!admin?._id) return;

    // ✅ Join admin room via shared socket
    joinRoom(admin._id, "admin");
    const socket = getSocket();

    // ✅ Fetch all users
    (async () => {
      try {
        const res = await API.get("/admins/users");
        setUsers(res.data || []);
      } catch (err) {
        console.error("Error fetching users:", err?.message || err);
      }
    })();

    // ✅ Listen for incoming messages (dedupe by _id)
    socket.on("message:receive", (msg) => {
      if (
        msg.senderId === admin._id ||
        msg.receiverId === admin._id ||
        (activeUser && (msg.senderId === activeUser._id || msg.receiverId === activeUser._id))
      ) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
    });

    // No deletion events handled; chats persist

    // ✅ Typing from user
    socket.on("typing", (t) => {
      if (activeUser?._id && t?.fromId === activeUser._id) {
        setUserTyping(!!t.typing);
      }
    });

    return () => {
      socket.off("message:receive");
      socket.off("typing");
    };
  }, [admin?._id, activeUser]);

  const loadConversation = async (userId) => {
    setActiveUser(users.find((u) => u._id === userId));
    try {
      const res = await API.get(`/chats/conversations`, { params: { userId, adminId: admin._id } });
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error("Error loading conversation:", err?.message || err);
    }
  };

  // Sync activeUser from parent selection
  useEffect(() => {
    if (propActiveUser?._id) {
      setActiveUser(propActiveUser);
      loadConversation(propActiveUser._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propActiveUser?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!content.trim() || !activeUser) return;
    const socket = getSocket();
    socket.emit("message:new", {
      senderId: admin._id,
      receiverId: activeUser._id,
      content,
      senderRole: "Admin",
      receiverRole: "User",
    });
    setContent("");
    // stop typing when message sent
    socket.emit("typing", { fromId: admin._id, toId: activeUser._id, typing: false });
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setContent(val);
    if (!activeUser?._id) return;
    const socket = getSocket();
    socket.emit("typing", { fromId: admin._id, toId: activeUser._id, typing: true });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing", { fromId: admin._id, toId: activeUser._id, typing: false });
    }, 1000);
  };

  // No clear conversation; chats persist

  return (
    <div className="row g-0">
      <div className="col-md-3 sidebar">
        <h5 className="mb-3">Users</h5>
        {users.map((u) => (
          <div
            key={u._id}
            className={`user-item ${activeUser?._id === u._id ? "active" : ""}`}
            onClick={() => loadConversation(u._id)}
          >
            <Avatar name={u.name} src={u.profilePicture} size={28} />
            <span className="name-strong">{u.name}</span>
          </div>
        ))}
      </div>

      <div className="col-md-9 chat-pane">
        {activeUser ? (
          <>
            <div className="chat-header flex">
              <Avatar name={activeUser.name} src={activeUser.profilePicture} size={32} />
              <span className="name-strong">Chat with {activeUser.name}</span>
            </div>
            <div className="messages">
              {messages.map((msg) => (
                <div key={msg._id} className={`row-msg ${msg.senderId === admin._id ? "admin" : "user"}`}>
                  {msg.senderId !== admin._id && (
                    <Avatar name={activeUser.name} src={activeUser.profilePicture} size={28} />
                  )}
                  <div className={`bubble ${msg.senderId === admin._id ? "bubble-admin" : "bubble-user"}`}>
                    <div className="meta">
                      {msg.senderId === admin._id ? (admin?.name || "Admin") : activeUser.name} · {new Date(msg.timestamp).toLocaleString()}
                    </div>
                    {msg.content}
                  </div>
                  {msg.senderId === admin._id && (
                    <Avatar name={admin?.name || "Admin"} src={admin?.profilePicture} size={28} />
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="input-bar">
              <input
                type="text"
                value={content}
                onChange={handleChange}
                placeholder="Type your message..."
              />
              <button onClick={sendMessage} disabled={!content.trim()}>Send</button>
            </div>
            {userTyping && (
              <div className="subtle" style={{ padding: "0 16px 8px" }}>
                {activeUser?.name} is typing...
              </div>
            )}
          </>
        ) : (
          <div className="no-chat">👆 Select a user to start chatting</div>
        )}
      </div>
    </div>
  );
}
