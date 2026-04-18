import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

/** Basic RFC-style email check (no spaces, must have @ and domain with TLD). */
function isValidEmail(value) {
  const email = String(value).trim();
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedEmail = form.email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/auth/register", {
        ...form,
        email: trimmedEmail,
      });
      login(data.token, data.user);
      navigate(data.user.role === "admin" ? "/admin" : "/patient");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card narrow">
      <h2>Register</h2>
      <form onSubmit={onSubmit} className="grid">
        <input name="name" placeholder="Name" value={form.name} onChange={onChange} required />
        <input
          name="email"
          type="email"
          value={form.email}
          placeholder="Email"
          onChange={onChange}
          required
          autoComplete="email"
          inputMode="email"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={onChange}
          required
        />
        <select name="role" value={form.role} onChange={onChange}>
          <option value="user">Citizen / Patient</option>
          <option value="admin">Hospital Admin</option>
        </select>
        <button disabled={loading}>{loading ? "Please wait..." : "Create account"}</button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      <p>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
