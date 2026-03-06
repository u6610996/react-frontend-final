import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

const statusClass = (s) => {
  if (s === "ACCEPTED") return "accepted";
  if (s === "INIT") return "init";
  if (s?.startsWith("CANCEL")) return "cancel";
  if (s?.startsWith("CLOSE")) return "close";
  return "";
};

export default function BookBorrow() {
  const { user } = useUser();
  const [borrows, setBorrows] = useState([]);
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ bookId: "", targetDate: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    const [b, bk] = await Promise.all([
      fetch(`${API_URL}/api/borrow`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API_URL}/api/book`,   { credentials: "include" }).then(r => r.json()),
    ]);
    setBorrows(Array.isArray(b) ? b : []);
    setBooks(Array.isArray(bk) ? bk : []);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async () => {
    setSubmitting(true);
    await fetch(`${API_URL}/api/borrow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });
    setForm({ bookId: "", targetDate: "" });
    setSubmitting(false);
    fetchAll();
  };

  const handleStatusUpdate = async (id, status) => {
    await fetch(`${API_URL}/api/borrow/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    fetchAll();
  };

  const bookTitle = (bookId) =>
    books.find(b => b._id === bookId)?.title || bookId;

  return (
    <div>
      <h1>{user.role === "ADMIN" ? "Borrow Requests" : "Borrow a Book"}</h1>

      {user.role === "USER" && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3>New Request</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div className="field">
              <label>Book</label>
              <select value={form.bookId} onChange={e => setForm(p => ({ ...p, bookId: e.target.value }))}>
                <option value="">— Select a book —</option>
                {books.map(b => (
                  <option key={b._id} value={b._id}>{b.title}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Pickup Date</label>
              <input type="date" value={form.targetDate}
                onChange={e => setForm(p => ({ ...p, targetDate: e.target.value }))} />
            </div>
          </div>
          <button
            className="primary"
            onClick={handleCreate}
            disabled={!form.bookId || !form.targetDate || submitting}
          >
            {submitting ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {borrows.length === 0 ? (
          <p style={{ padding: '1.5rem', color: '#888', textAlign: 'center', fontSize: '0.875rem' }}>
            No requests yet.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Created</th>
                <th>Pickup Date</th>
                <th>Status</th>
                {user.role === "ADMIN" && <th>Update</th>}
              </tr>
            </thead>
            <tbody>
              {borrows.map(b => (
                <tr key={b._id}>
                  <td style={{ fontWeight: 500 }}>{bookTitle(b.bookId)}</td>
                  <td style={{ color: '#555', fontSize: '0.8rem' }}>
                    {new Date(b.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ color: '#555', fontSize: '0.8rem' }}>
                    {new Date(b.targetDate).toLocaleDateString()}
                  </td>
                  <td>
                    <span className={`badge ${statusClass(b.status)}`}>{b.status}</span>
                  </td>
                  {user.role === "ADMIN" && (
                    <td>
                      <select
                        defaultValue=""
                        onChange={e => e.target.value && handleStatusUpdate(b._id, e.target.value)}
                        style={{ width: 'auto' }}
                      >
                        <option value="" disabled>Change…</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="CANCEL-ADMIN">CANCEL-ADMIN</option>
                        <option value="CLOSE-NO-AVAILABLE-BOOK">CLOSE-NO-AVAILABLE-BOOK</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
