import React, { useState } from "react";
import { login, register } from "../../services/authService";

export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (isRegister) {
        const res = await register({ name, email, password, role });
        localStorage.setItem("wc_token", JSON.stringify(res.data));
        onLogin(res.data);
      } else {
        const res = await login({ email, password });
        localStorage.setItem("wc_token", JSON.stringify(res.data));
        onLogin(res.data);
      }
    } catch (err) {
      alert(err?.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ✅ Internal CSS for nice look */}
      <style>
        {`
          .fade-in {
            animation: fadeInUp 0.6s ease;
          }
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .btn-animate {
            transition: all 0.3s ease;
          }
          .btn-animate:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          }
          .btn-animate:active {
            transform: scale(0.97);
          }
          .toggle-section {
            transition: all 0.4s ease;
          }
        `}
      </style>

      <div className="container mt-5">
        <div
          className="card p-4 shadow fade-in"
          style={{ maxWidth: 420, margin: "auto", borderRadius: "12px" }}
        >
          <h4 className="mb-3 text-center text-primary">
            {isRegister ? "Create Account" : "Welcome Back"}
          </h4>

          <form onSubmit={submit} className="toggle-section">
            {/* Toggle Login/Register */}
            <div className="mb-3 text-center">
              <div className="form-check form-check-inline">
                <input
                  type="radio"
                  className="form-check-input"
                  checked={!isRegister}
                  onChange={() => setIsRegister(false)}
                />
                <label className="form-check-label">Login</label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  type="radio"
                  className="form-check-input"
                  checked={isRegister}
                  onChange={() => setIsRegister(true)}
                />
                <label className="form-check-label">Register</label>
              </div>
            </div>

            {isRegister && (
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <input
                type="email"
                className="form-control"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {isRegister && (
              <div className="mb-3">
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100 btn-animate"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Register"
                : "Login"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
  