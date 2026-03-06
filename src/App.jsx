import './App.css';
import { Route, Routes, Link, useLocation } from 'react-router-dom';
import RequireAuth from './middleware/RequireAuth';
import Login from './components/Login';
import Logout from './components/Logout';
import Books from './components/Books';
import { BookDetail } from './components/BookDetail';
import BookBorrow from './components/BookBorrow';
import { useUser } from './contexts/UserProvider';

function Navbar() {
  const { user } = useUser();
  const location = useLocation();

  const linkStyle = (path) => ({
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.875rem',
    background: location.pathname.startsWith(path) ? '#f0f0f0' : 'transparent',
    color: '#1a1a1a',
  });

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.9rem 0',
      borderBottom: '1px solid #e8e8e8',
      marginBottom: '2rem',
    }}>
      <span style={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.3px' }}>
        📚 Library
      </span>
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        {user.isLoggedIn && <Link to="/books" style={linkStyle('/books')}>Books</Link>}
        {user.isLoggedIn && (
          <Link to="/borrow" style={linkStyle('/borrow')}>
            {user.role === 'ADMIN' ? 'Requests' : 'Borrow'}
          </Link>
        )}
        {!user.isLoggedIn && <Link to="/login" style={linkStyle('/login')}>Login</Link>}
        {user.isLoggedIn && (
          <>
            <span style={{ fontSize: '0.75rem', color: '#888', margin: '0 0.3rem' }}>
              {user.email}
              <span style={{
                marginLeft: '0.4rem',
                padding: '0.1rem 0.45rem',
                background: user.role === 'ADMIN' ? '#1a1a1a' : '#e8f0fe',
                color: user.role === 'ADMIN' ? '#fff' : '#1a73e8',
                borderRadius: '20px',
                fontSize: '0.7rem',
                fontWeight: 600,
              }}>{user.role}</span>
            </span>
            <Link to="/logout" style={{ ...linkStyle('/logout'), color: '#888' }}>Logout</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/logout"   element={<RequireAuth><Logout /></RequireAuth>} />
        <Route path="/books"    element={<RequireAuth><Books /></RequireAuth>} />
        <Route path="/books/:id" element={<RequireAuth><BookDetail /></RequireAuth>} />
        <Route path="/borrow"   element={<RequireAuth><BookBorrow /></RequireAuth>} />
      </Routes>
    </>
  );
}

export default App;
