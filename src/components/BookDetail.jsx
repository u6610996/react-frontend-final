import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

export function BookDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});

  const loadBook = async () => {
    const res = await fetch(`${API_URL}/api/book/${id}`, { credentials: "include" });
    const data = await res.json();
    setBook(data);
    setForm(data);
  };

  useEffect(() => { loadBook(); }, [id]);

  const handleUpdate = async () => {
    await fetch(`${API_URL}/api/book/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title: form.title, author: form.author, quantity: form.quantity, location: form.location, status: form.status }),
    });
    setEditMode(false);
    loadBook();
  };

  const handleDelete = async () => {
    if (!confirm("Soft-delete this book?")) return;
    await fetch(`${API_URL}/api/book/${id}`, { method: "DELETE", credentials: "include" });
    navigate("/books");
  };

  if (!book) return <p style={{ color: '#888', padding: '2rem' }}>Loading…</p>;

  const statusCls = book.status === "ACTIVE" ? "active" : "deleted";

  return (
    <div>
      <button onClick={() => navigate("/books")} style={{ marginBottom: '1.2rem' }}>
        ← Back
      </button>

      <div className="card">
        {!editMode ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ marginBottom: '0.25rem' }}>{book.title}</h2>
                <p style={{ color: '#555', fontSize: '0.9rem', marginBottom: '1rem' }}>{book.author}</p>
              </div>
              <span className={`badge ${statusCls}`}>{book.status}</span>
            </div>

            <hr className="divider" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', fontSize: '0.875rem' }}>
              <div>
                <p style={{ color: '#888', fontSize: '0.75rem', marginBottom: '0.2rem' }}>QUANTITY</p>
                <p style={{ fontWeight: 500 }}>{book.quantity}</p>
              </div>
              <div>
                <p style={{ color: '#888', fontSize: '0.75rem', marginBottom: '0.2rem' }}>LOCATION</p>
                <p style={{ fontWeight: 500 }}>{book.location || '—'}</p>
              </div>
            </div>

            {user.role === "ADMIN" && (
              <>
                <hr className="divider" />
                <div className="row">
                  <button onClick={() => setEditMode(true)}>Edit</button>
                  <button className="danger" onClick={handleDelete}>Delete</button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h3>Edit Book</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="field">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="field">
                <label>Author</label>
                <input value={form.author} onChange={e => setForm(p => ({ ...p, author: e.target.value }))} />
              </div>
              <div className="field">
                <label>Quantity</label>
                <input type="number" value={form.quantity} onChange={e => setForm(p => ({ ...p, quantity: +e.target.value }))} />
              </div>
              <div className="field">
                <label>Location</label>
                <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
              </div>
              <div className="field">
                <label>Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DELETED">DELETED</option>
                </select>
              </div>
            </div>
            <hr className="divider" />
            <div className="row">
              <button className="primary" onClick={handleUpdate}>Save changes</button>
              <button onClick={() => setEditMode(false)}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
