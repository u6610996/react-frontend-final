import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const API_URL = import.meta.env.VITE_API_URL;

export default function Books() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState({ title: "", author: "" });
  const [showForm, setShowForm] = useState(false);
  const [newBook, setNewBook] = useState({ title: "", author: "", quantity: 0, location: "" });

  const fetchBooks = async () => {
    const params = new URLSearchParams();
    if (search.title)  params.append("title",  search.title);
    if (search.author) params.append("author", search.author);
    const res = await fetch(`${API_URL}/api/book?${params}`, { credentials: "include" });
    setBooks(await res.json());
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleCreate = async () => {
    await fetch(`${API_URL}/api/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(newBook),
    });
    setShowForm(false);
    setNewBook({ title: "", author: "", quantity: 0, location: "" });
    fetchBooks();
  };

  const statusBadge = (status) => {
    const cls = status === "ACTIVE" ? "active" : "deleted";
    return <span className={`badge ${cls}`}>{status}</span>;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
        <h1 style={{ margin: 0 }}>Books</h1>
        {user.role === "ADMIN" && (
          <button className="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Book'}
          </button>
        )}
      </div>

      {/* Search */}
      <div className="card" style={{ padding: '1rem' }}>
        <div className="row">
          <div style={{ flex: 1 }}>
            <input
              placeholder="Search by title"
              value={search.title}
              onChange={e => setSearch(p => ({ ...p, title: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && fetchBooks()}
            />
          </div>
          <div style={{ flex: 1 }}>
            <input
              placeholder="Search by author"
              value={search.author}
              onChange={e => setSearch(p => ({ ...p, author: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && fetchBooks()}
            />
          </div>
          <button onClick={fetchBooks}>Search</button>
        </div>
      </div>

      {/* Add Book Form */}
      {showForm && (
        <div className="card">
          <h3>New Book</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div className="field">
              <label>Title</label>
              <input placeholder="Book title" value={newBook.title}
                onChange={e => setNewBook(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="field">
              <label>Author</label>
              <input placeholder="Author name" value={newBook.author}
                onChange={e => setNewBook(p => ({ ...p, author: e.target.value }))} />
            </div>
            <div className="field">
              <label>Quantity</label>
              <input type="number" value={newBook.quantity}
                onChange={e => setNewBook(p => ({ ...p, quantity: +e.target.value }))} />
            </div>
            <div className="field">
              <label>Location</label>
              <input placeholder="Shelf / room" value={newBook.location}
                onChange={e => setNewBook(p => ({ ...p, location: e.target.value }))} />
            </div>
          </div>
          <div className="row" style={{ marginTop: '0.4rem' }}>
            <button className="primary" onClick={handleCreate}
              disabled={!newBook.title || !newBook.author}>Create</button>
            <button onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Book List */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {books.length === 0 ? (
          <p style={{ padding: '1.5rem', color: '#888', textAlign: 'center', fontSize: '0.875rem' }}>
            No books found.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Qty</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book._id}
                  onClick={() => navigate(`/books/${book._id}`)}
                  style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 500 }}>{book.title}</td>
                  <td style={{ color: '#555' }}>{book.author}</td>
                  <td>{book.quantity}</td>
                  <td style={{ color: '#555' }}>{book.location}</td>
                  <td>{statusBadge(book.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
