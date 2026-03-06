//You can modify this component.

import { useRef, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { Navigate } from "react-router-dom";

export default function Login() {
  const [state, setState] = useState({ loading: false, error: false });
  const emailRef = useRef();
  const passRef = useRef();
  const { user, login } = useUser();

  async function onLogin() {
    setState({ loading: true, error: false });
    const result = await login(emailRef.current.value, passRef.current.value);
    setState({ loading: false, error: !result });
  }

  if (user.isLoggedIn) return <Navigate to="/books" replace />;

  return (
    <div style={{ maxWidth: 360, margin: '4rem auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Sign in</h2>

        <div className="field">
          <label>Email</label>
          <input type="email" ref={emailRef} placeholder="you@example.com" />
        </div>

        <div className="field">
          <label>Password</label>
          <input type="password" ref={passRef} placeholder="••••••••"
            onKeyDown={e => e.key === 'Enter' && onLogin()} />
        </div>

        {state.error && (
          <p style={{ fontSize: '0.8rem', color: '#c0392b', marginBottom: '0.8rem' }}>
            Incorrect email or password.
          </p>
        )}

        <button
          className="primary"
          onClick={onLogin}
          disabled={state.loading}
          style={{ width: '100%', justifyContent: 'center', marginTop: '0.4rem' }}
        >
          {state.loading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>
    </div>
  );
}
