import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5192/api';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function LoansList() {
  const [loans, setLoans]     = useState([]);
  const [books, setBooks]     = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const [lRes, bRes, mRes] = await Promise.all([
        fetch(`${API_BASE}/loans`),
        fetch(`${API_BASE}/books`),
        fetch(`${API_BASE}/members`)
      ]);
      if (!lRes.ok) throw new Error('Failed to fetch loans');
      if (!bRes.ok) throw new Error('Failed to fetch books');
      if (!mRes.ok) throw new Error('Failed to fetch members');
      const [l, b, m] = await Promise.all([lRes.json(), bRes.json(), mRes.json()]);
      setLoans(l);
      setBooks(b);
      setMembers(m);
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startCreate = () => { setEditing(null); setShowForm(true); };
  const startEdit   = (loan) => { setEditing(loan); setShowForm(true); };
  const cancel      = () => { setShowForm(false); setEditing(null); };

  const save = async (payload) => {
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/loans/${editing.loanId}`, {
          method: 'PUT',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update loan');
      } else {
        const res = await fetch(`${API_BASE}/loans`, {
          method: 'POST',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create loan');
      }
      cancel();
      await load();
    } catch (e) {
      alert(e.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this loan?')) return;
    try {
      const res = await fetch(`${API_BASE}/loans/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete loan');
      await load();
    } catch (e) {
      alert(e.message || 'Delete failed');
    }
  };

  if (loading) return <p className="text-muted">Loading loans...</p>;
  if (error)   return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>📚 Loans</h2>
        {!showForm && <button className="btn btn-primary" onClick={startCreate}>+ Add Loan</button>}
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <LoanForm
              books={books}
              members={members}
              initial={editing}
              onCancel={cancel}
              onSave={save}
            />
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>#ID</th>
              <th>Book</th>
              <th>Member</th>
              <th>Loan Date</th>
              <th>Return Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loans.map(l => (
              <tr key={l.loanId}>
                <td>{l.loanId}</td>
                <td>{l.book?.title || `#${l.bookId}`}</td>
                <td>{l.member?.fullName || `#${l.memberId}`}</td>
                <td>{l.loanDate ? new Date(l.loanDate).toLocaleDateString() : '-'}</td>
                <td>{l.returnDate ? new Date(l.returnDate).toLocaleDateString() : '—'}</td>
                <td>
                  <div className="btn-group">
                    <button className="btn btn-sm btn-warning" onClick={() => startEdit(l)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => remove(l.loanId)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {loans.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center">No loans found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LoanForm({ books, members, initial, onCancel, onSave }) {
  const [bookId, setBookId]         = useState(initial?.bookId || '');
  const [memberId, setMemberId]     = useState(initial?.memberId || '');
  const [loanDate, setLoanDate]     = useState(initial?.loanDate ? initial.loanDate.substring(0,10) : '');
  const [returnDate, setReturnDate] = useState(initial?.returnDate ? initial.returnDate.substring(0,10) : '');

  const submit = (e) => {
    e.preventDefault();
    onSave({
      loanId: initial?.loanId || 0,
      bookId: Number(bookId),
      memberId: Number(memberId),
      loanDate: loanDate ? new Date(loanDate).toISOString() : new Date().toISOString(),
      returnDate: returnDate ? new Date(returnDate).toISOString() : null,
    });
  };

  return (
    <form onSubmit={submit} className="row g-3">
      <div className="col-md-6">
        <label className="form-label">Book</label>
        <select className="form-select" value={bookId} onChange={e=>setBookId(e.target.value)} required>
          <option value="" disabled>Select a book</option>
          {books.map(b => <option key={b.bookId} value={b.bookId}>{b.title}</option>)}
        </select>
      </div>
      <div className="col-md-6">
        <label className="form-label">Member</label>
        <select className="form-select" value={memberId} onChange={e=>setMemberId(e.target.value)} required>
          <option value="" disabled>Select a member</option>
          {members.map(m => <option key={m.memberId} value={m.memberId}>{m.fullName}</option>)}
        </select>
      </div>
      <div className="col-md-6">
        <label className="form-label">Loan Date</label>
        <input type="date" className="form-control" value={loanDate} onChange={e=>setLoanDate(e.target.value)} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Return Date</label>
        <input type="date" className="form-control" value={returnDate} onChange={e=>setReturnDate(e.target.value)} />
      </div>
      <div className="col-12 d-flex gap-2">
        <button type="submit" className="btn btn-success">{initial ? 'Update' : 'Create'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
