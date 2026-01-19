import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [urls, setUrls] = useState([]);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) navigate("/");
    else fetchUrls();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUrls = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/url/my-urls", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUrls(res.data);
    } catch {
      showToast("Session expired", "error");
      logout();
    }
  };

  const handleShorten = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:5000/api/url/shorten",
        { originalUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOriginalUrl("");
      showToast("Short URL created 🎉");
      fetchUrls();
    } catch {
      showToast("Failed to shorten URL", "error");
    }
  };

  const deleteUrl = async (id) => {
    if (!window.confirm("Delete this short URL?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/url/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast("URL deleted 🗑️");
      setUrls(urls.filter((u) => u._id !== id));
    } catch {
      showToast("Failed to delete URL", "error");
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(`http://localhost:5000/${code}`);
    showToast("Copied to clipboard 📋");
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div style={styles.page}>
      {toast && (
        <div
          style={{
            ...styles.toast,
            background: toast.type === "error" ? "#ef4444" : "#22c55e"
          }}
        >
          {toast.message}
        </div>
      )}

      <div style={styles.navbar}>
        <h2>🔗 URL Shortener</h2>
        <button onClick={logout} style={styles.logout}>Logout</button>
      </div>

      <div style={styles.container}>
        <form onSubmit={handleShorten} style={styles.inputCard}>
          <input
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="Paste your long URL here..."
            required
            style={styles.input}
          />
          <button style={styles.shortenBtn}>Shorten</button>
        </form>

        <div style={styles.grid}>
          {urls.map((u) => (
            <div key={u._id} style={styles.card}>
              <p style={styles.label}>Original</p>
              <p style={styles.text}>{u.originalUrl}</p>

              <p style={styles.label}>Short</p>
              <a
                href={`http://localhost:5000/${u.shortCode}`}
                target="_blank"
                rel="noreferrer"
                style={styles.shortLink}
              >
                http://localhost:5000/{u.shortCode}
              </a>

              <div style={styles.cardFooter}>
                <span>👆 {u.clicks}</span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    style={styles.copyBtn}
                    onClick={() => copyToClipboard(u.shortCode)}
                  >
                    Copy
                  </button>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => deleteUrl(u._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* STYLES */
const styles = {
  page: { minHeight: "100vh", background: "#020617", color: "#fff" },
  toast: { position: "fixed", top: 20, right: 20, padding: 14, borderRadius: 8 },
  navbar: {
    display: "flex", justifyContent: "space-between",
    padding: "20px 40px", background: "#020617"
  },
  logout: { background: "red", border: "none", color: "#fff", padding: "8px 16px", borderRadius: 6 },
  container: { maxWidth: 900, margin: "40px auto", padding: "0 20px" },
  inputCard: { display: "flex", gap: 10, marginBottom: 30 },
  input: { flex: 1, padding: 12, borderRadius: 8, border: "none" },
  shortenBtn: { padding: "12px 20px", borderRadius: 8, background: "#38bdf8", border: "none" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 },
  card: { background: "#020617", padding: 20, borderRadius: 12, border: "1px solid #1e293b" },
  label: { fontSize: 12, opacity: 0.6 },
  text: { wordBreak: "break-all" },
  shortLink: { color: "#38bdf8", fontWeight: "bold" },
  cardFooter: { display: "flex", justifyContent: "space-between", marginTop: 10 },
  copyBtn: { background: "#22c55e", border: "none", padding: "6px 10px", borderRadius: 6 },
  deleteBtn: { background: "#ef4444", border: "none", padding: "6px 10px", borderRadius: 6 }
};

export default Dashboard;
