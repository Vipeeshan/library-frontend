import React, { useEffect, useState } from 'react';

function Login() {
  const [backendOk, setBackendOk] = useState(false);
  const [username, setUsername]   = useState('');
  const [password, setPassword]   = useState('');
  const [ok, setOk]               = useState('');
  const [err, setErr]              = useState('');

  // Health check to ensure backend is reachable
  useEffect(() => {
    fetch('http://localhost:5192/api/books')
      .then(r => setBackendOk(r.ok))
      .catch(() => setBackendOk(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOk('');
    setErr('');
    try {
      const res = await fetch('http://localhost:5192/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) throw new Error('Invalid credentials');
      const data = await res.json(); // { token, expiration }
      localStorage.setItem('token', data.token);
      setOk('✅ Logged in successfully.');
    } catch (e) {
      setErr(e.message || 'Login failed');
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: '400px' }}>
      <h2 className="mb-4 text-center">🔑 Librarian Login</h2>
      
      {!backendOk && (
        <div className="alert alert-warning p-2 text-center">
          Backend not verified yet (or offline). You can still try to log in.
        </div>
      )}

      {ok && <div className="alert alert-success">{ok}</div>}
      {err && <div className="alert alert-danger">{err}</div>}

      <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label">Username</label>
          <input 
            type="text"
            className="form-control"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
            placeholder="Enter your username"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Password</label>
          <input 
            type="password"
            className="form-control"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
          />
        </div>

        <button type="submit" className="btn btn-primary w-100">
          Login
        </button>
      </form>
    </div>
  );
}

export default Login;
