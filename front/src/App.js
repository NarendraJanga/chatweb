import React, { useState, useEffect } from "react";
import LoginForm from "./components/Auth/LoginForm";
import AdminDashboard from "./components/Dashboard/AdminDashboard";
import UserDashboard from "./components/Dashboard/UserDashboard";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/chat.css";

function App() {
  const [tokenData, setTokenData] = useState(() => {
    const raw = localStorage.getItem("wc_token");
    return raw ? JSON.parse(raw) : null;
  });

  // Listen for login/logout from other tabs
  useEffect(() => {
    const handler = () => {
      const raw = localStorage.getItem("wc_token");
      setTokenData(raw ? JSON.parse(raw) : null);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  // If not logged in → show login page
  if (!tokenData) {
    return (
      <div className="container mt-5">
        <div className="card shadow p-4">
          <h2 className="text-center mb-4 text-primary">Welcome to WebChating</h2>
          <LoginForm
            onLogin={(d) => {
              localStorage.setItem("wc_token", JSON.stringify(d));
              setTokenData(d);
            }}
          />
        </div>
      </div>
    );
  }

  // If admin → show Admin Dashboard (case-insensitive role check)
  if ((tokenData.user.role || "").toLowerCase() === "admin") {
    return (
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center p-3 bg-dark text-white">
          <h3 className="mb-0">AdminChat Panel</h3>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => {
              localStorage.removeItem("wc_token");
              setTokenData(null);
            }}
          >
            Logout
          </button>
        </div>
        <AdminDashboard token={tokenData.token} user={tokenData.user} />
      </div>
    );
  }

  // Else → user dashboard
  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center p-3 bg-success text-white">
        <h3 className="mb-0">UserChat</h3>
        <button
          className="btn btn-light btn-sm"
          onClick={() => {
            localStorage.removeItem("wc_token");
            setTokenData(null);
          }}
        >
          Logout
        </button>
      </div>
      <UserDashboard token={tokenData.token} user={tokenData.user} />
    </div>
  );
}

export default App;
