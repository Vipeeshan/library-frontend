import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5192/api';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function MembersList() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null); // member

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/members`);
      if (!res.ok) throw new Error('Failed to fetch members');
      setMembers(await res.json());
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startCreate = () => { setEditing(null); setShowForm(true); };
  const startEdit = (m) => { setEditing(m); setShowForm(true); };
  const cancel = () => { setShowForm(false); setEditing(null); };

  const save = async (payload) => {
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/members/${editing.memberId}`, {
          method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update member');
      } else {
        const res = await fetch(`${API_BASE}/members`, {
          method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create member');
      }
      cancel(); await load();
    } catch (e) { alert(e.message || 'Save failed'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this member?')) return;
    try {
      const res = await fetch(`${API_BASE}/members/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete member');
      await load();
    } catch (e) { alert(e.message || 'Delete failed'); }
  };

  if (loading) return <div className="alert alert-info">Loading members...</div>;
  if (error)   return <div className="alert alert-danger">Error: {error}</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Members</h2>
        {!showForm && <button className="btn btn-primary" onClick={startCreate}>+ Add Member</button>}
      </div>

      {showForm && (
        <div className="card p-3 mb-4 shadow-sm">
          <MemberForm initial={editing} onCancel={cancel} onSave={save} />
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-bordered table-hover">
          <thead className="table-light">
            <tr>
              <th>#ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ width: '150px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map(m => (
              <tr key={m.memberId}>
                <td>{m.memberId}</td>
                <td>{m.fullName}</td>
                <td>{m.email || '-'}</td>
                <td>{m.phone || '-'}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="btn btn-warning btn-sm" onClick={()=>startEdit(m)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>remove(m.memberId)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {members.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted">No members found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MemberForm({ initial, onCancel, onSave }) {
  const [fullName, setFullName] = useState(initial?.fullName || '');
  const [email, setEmail]       = useState(initial?.email || '');
  const [phone, setPhone]       = useState(initial?.phone || '');

  const submit = (e) => {
    e.preventDefault();
    onSave({
      memberId: initial?.memberId || 0,
      fullName,
      email,
      phone
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="mb-3">
        <label className="form-label">Full Name</label>
        <input className="form-control" value={fullName} onChange={e=>setFullName(e.target.value)} required />
      </div>
      <div className="mb-3">
        <label className="form-label">Email</label>
        <input type="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label">Phone</label>
        <input className="form-control" value={phone} onChange={e=>setPhone(e.target.value)} />
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-success">{initial ? 'Update' : 'Create'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
