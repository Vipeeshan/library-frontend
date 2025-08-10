import React, { useEffect, useState } from 'react';

function Register() {
  const [backendOk, setBackendOk] = useState(false);
  const [username, setUsername]   = useState('');
  const [password, setPassword]   = useState('');
  const [email, setEmail]         = useState('');
  const [ok, setOk] = useState('');
  const [err, setErr] = useState('');

  // Health check on mount
  useEffect(() => {
    fetch('http://localhost:5192/api/books')
      .then(r => setBackendOk(r.ok))
      .catch(() => setBackendOk(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOk('');
    setErr('');

    const token = localStorage.getItem('token');
    if (!token) {
      setErr('You must be logged in as a Librarian to register another librarian.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5192/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type':'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ username, password, email })
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Registration failed');
      }
      setOk('Registration successful!');
      setUsername('');
      setPassword('');
      setEmail('');
    } catch (e) {
      setErr(e.message || 'Registration failed');
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: '500px' }}>
      <h2 className="mb-4">Register Librarian</h2>

      {!backendOk && (
        <div className="alert alert-warning">
          Backend not verified yet (or offline). Endpoints may fail.
        </div>
      )}

      {ok && <div className="alert alert-success">{ok}</div>}
      {err && <div className="alert alert-danger">{err}</div>}

      <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label">Username</label>
          <input
            className="form-control"
            value={username}
            onChange={e=>setUsername(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={e=>setPassword(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={e=>setEmail(e.target.value)}
            required
          />
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary">
            Register
          </button>
        </div>
      </form>
    </div>
  );
}

export default Register;
