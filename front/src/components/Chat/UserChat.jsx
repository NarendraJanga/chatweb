// ui/src/components/UserChat.jsx
import React, { useState, useEffect, useRef } from "react";
import API from "../../services/api";
import Avatar from "../common/Avatar";
import { getSocket, joinRoom } from "../../services/socketService";

export default function UserChat({ user }) {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [adminId, setAdminId] = useState(null);
  const [adminInfo, setAdminInfo] = useState(null);
  const [adminOnline, setAdminOnline] = useState(false);
  const messagesEndRef = useRef(null);
  const presenceRef = useRef({ admins: [], users: [] });
  const typingTimerRef = useRef(null);
  const [adminTyping, setAdminTyping] = useState(false);

  useEffect(() => {
    if (!user?._id) return;

    // ✅ Join user room with role via shared socket
    joinRoom(user._id, "user");
    const socket = getSocket();

    // ✅ Fetch the first available admin (handle 404 gracefully)
    (async () => {
      try {
        const res = await API.get("/admins/first");
        if (res?.data?._id) {
          setAdminId(res.data._id);
          setAdminInfo(res.data);
          // If we already have a presence snapshot, compute availability now
          if (Array.isArray(presenceRef.current.admins)) {
            setAdminOnline(presenceRef.current.admins.includes(res.data._id));
          }
        } else {
          setAdminId(null);
          setAdminInfo(null);
        }
      } catch (err) {
        if (err?.response?.status === 404) {
          // No admin exists yet; keep adminId null and avoid throwing
          setAdminId(null);
        } else {
          console.error("Error fetching first admin:", err?.message || err);
        }
      }
    })();

    // ✅ Load existing conversation (persisted)
    (async () => {
      try {
        // If adminId unknown yet, first fetch admin to avoid loading wrong thread
        let aId = adminId;
        if (!aId) {
          try {
            const resA = await API.get("/admins/first");
            aId = resA?.data?._id || null;
            if (aId) {
              setAdminId(aId);
              setAdminInfo(resA.data);
            }
          } catch (_) {
            // ignore; no admin yet
          }
        }
        const params = aId ? { userId: user._id, adminId: aId } : { userId: user._id };
        const res = await API.get(`/chats/conversations`, { params });
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error("Error loading conversation:", err?.message || err);
      }
    })();

    // ✅ Listen for new messages
    socket.on("message:receive", (msg) => {
      if (msg.senderId === user._id || msg.receiverId === user._id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    // no deletion events handled; chats persist

    // ✅ Presence events
    socket.on("presence:snapshot", (snap) => {
      presenceRef.current = snap || { admins: [], users: [] };
      if (adminId && Array.isArray(snap.admins)) {
        setAdminOnline(snap.admins.includes(adminId));
      }
    });
    socket.on("presence:update", (p) => {
      if (p.role === "admin" && p.id === adminId) {
        setAdminOnline(!!p.online);
      }
    });

    // ✅ Typing from admin
    socket.on("typing", (t) => {
      if (t?.fromId === adminId) {
        setAdminTyping(!!t.typing);
      }
    });

    return () => {
      socket.off("message:receive");
      socket.off("presence:snapshot");
      socket.off("presence:update");
      socket.off("typing");
      // no deletion listeners
    };
  }, [user?._id, adminId]);

  // When adminId changes later (after async fetch), recompute availability from cached snapshot
  useEffect(() => {
    if (adminId && Array.isArray(presenceRef.current.admins)) {
      setAdminOnline(presenceRef.current.admins.includes(adminId));
    }
  }, [adminId]);

  useEffect(() => {
    // auto-scroll to bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!content.trim() || !adminId) return;
    const socket = getSocket();
    socket.emit("message:new", {
      senderId: user._id,
      receiverId: adminId,
      content,
      senderRole: "User",
      receiverRole: "Admin",
    });
    setContent("");
    // stop typing when message sent
    socket.emit("typing", { fromId: user._id, toId: adminId, typing: false });
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setContent(val);
    if (!adminId) return;
    // emit typing true immediately
    const socket = getSocket();
    socket.emit("typing", { fromId: user._id, toId: adminId, typing: true });
    // debounce turning off typing
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing", { fromId: user._id, toId: adminId, typing: false });
    }, 1000);
  };

  // No clear conversation; chats persist

  return (
    <div className="chat-shell">
      <div className="header-bar header-user">
        <div className="header-meta">
          <Avatar name={adminInfo?.name || "Admin"} src={adminInfo?.profilePicture} size={36} />
          <div>
            <div className="header-title">Chat with {adminInfo?.name || "Admin"}</div>
            <div className="subtle flex">
              <span className={`status-dot ${adminOnline ? "" : "status-off"}`}></span>
              {adminOnline ? "Available" : "Offline"}
            </div>
          </div>
        </div>
      </div>

      <div className="messages">
        {messages.map((msg) => (
          <div key={msg._id} className={`row-msg ${msg.senderId === user._id ? "user" : "admin"}`}>
            {msg.senderId !== user._id && (
              <Avatar name={adminInfo?.name || "Admin"} src={adminInfo?.profilePicture} size={28} />
            )}
            <div className={`bubble ${msg.senderId === user._id ? "bubble-user" : "bubble-admin"}`}>
              <div className="meta">
                {msg.senderId === user._id ? (user?.name || "You") : (adminInfo?.name || "Admin")} · {new Date(msg.timestamp).toLocaleString()}
              </div>
              {msg.content}
            </div>
            {msg.senderId === user._id && (
              <Avatar name={user?.name || "You"} src={user?.profilePicture} size={28} />
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {adminTyping && (
        <div className="subtle" style={{ padding: "0 16px 8px" }}>
          {adminInfo?.name || "Admin"} is typing...
        </div>
      )}

      <div className="input-bar">
        <input
          type="text"
          value={content}
          onChange={handleInputChange}
          placeholder={adminId ? "Type your message..." : "No admin available yet"}
          disabled={!adminId}
        />
        <button onClick={sendMessage} disabled={!adminId || !content.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
