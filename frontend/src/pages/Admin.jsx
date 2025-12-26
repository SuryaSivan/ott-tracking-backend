import { useEffect, useState } from "react";

export default function Admin() {
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [visible, setVisible] = useState({});
  const [plainPasswords, setPlainPasswords] = useState({});
  const [modal, setModal] = useState(null);

  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "DOCTOR",
  });

  // 🔐 HARD GUARD
  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    }
  }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/";
  };

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:5000/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUsers(await res.json());
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const createUser = async () => {
    await fetch("http://localhost:5000/api/auth/create-user", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    setPlainPasswords((p) => ({
      ...p,
      [form.username]: form.password,
    }));

    setForm({ username: "", password: "", role: "DOCTOR" });
    fetchUsers();
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Admin Dashboard</h2>

        <button style={styles.logout} onClick={logout}>
          Logout
        </button>

        <h3>Create User</h3>
        <input
          style={styles.input}
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <select
          style={styles.input}
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option>ADMIN</option>
          <option>DOCTOR</option>
          <option>NURSE</option>
          <option>BILLING</option>
          <option>ATTENDER</option>
        </select>

        <button style={styles.button} onClick={createUser}>
          Create
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f6f8",
  },
  card: {
    width: 420,
    background: "#fff",
    padding: 32,
    borderRadius: 12,
    boxShadow: "0 10px 25px rgba(0,0,0,.15)",
  },
  title: { textAlign: "center", marginBottom: 16 },
  input: {
    width: "100%",
    padding: 12,
    marginBottom: 12,
    borderRadius: 6,
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: 12,
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },
  logout: {
    width: "100%",
    padding: 10,
    marginBottom: 16,
    background: "#d32f2f",
    color: "#fff",
    border: "none",
    borderRadius: 6,
  },
};