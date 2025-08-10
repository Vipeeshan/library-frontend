import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = 'http://localhost:5192/api';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function BooksList() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  // Map categoryId -> category name
  const categoryName = useMemo(() => {
    const map = new Map(categories.map(c => [c.categoryId, c.name]));
    return (id) => map.get(id) || '';
  }, [categories]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [bRes, cRes] = await Promise.all([
        fetch(`${API_BASE}/books`),
        fetch(`${API_BASE}/categories`)
      ]);
      if (!bRes.ok) throw new Error('Failed to fetch books');
      if (!cRes.ok) throw new Error('Failed to fetch categories');
      const [b, c] = await Promise.all([bRes.json(), cRes.json()]);
      setBooks(b);
      setCategories(c);
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const startCreate = () => { setEditing(null); setShowForm(true); };
  const startEdit = (book) => { setEditing(book); setShowForm(true); };
  const cancelForm = () => { setShowForm(false); setEditing(null); };

  const saveBook = async (payload) => {
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/books/${editing.bookId}`, {
          method: 'PUT',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update book');
      } else {
        const res = await fetch(`${API_BASE}/books`, {
          method: 'POST',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create book');
      }
      cancelForm();
      await loadAll();
    } catch (e) {
      alert(e.message || 'Save failed');
    }
  };

  const deleteBook = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    try {
      const res = await fetch(`${API_BASE}/books/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete book');
      await loadAll();
    } catch (e) {
      alert(e.message || 'Delete failed');
    }
  };

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="m-0">Books</h2>
        {!showForm && (
          <button className="btn btn-success" onClick={startCreate}>
            + Add Book
          </button>
        )}
      </div>

      {/* Loading & Error */}
      {loading && <div className="text-muted">Loading books...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <BookForm
              categories={categories}
              initial={editing}
              onCancel={cancelForm}
              onSave={saveBook}
            />
          </div>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>#ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Published</th>
                <th>Category</th>
                <th style={{ width: '180px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map(b => (
                <tr key={b.bookId}>
                  <td>{b.bookId}</td>
                  <td>{b.title}</td>
                  <td>{b.author || '-'}</td>
                  <td>{b.publishedDate ? new Date(b.publishedDate).toLocaleDateString() : '-'}</td>
                  <td>{b.category?.name || categoryName(b.categoryId) || '-'}</td>
                  <td>
                    <div className="btn-group">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => startEdit(b)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteBook(b.bookId)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No books found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BookForm({ categories, initial, onCancel, onSave }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [author, setAuthor] = useState(initial?.author || '');
  const [publishedDate, setPublishedDate] = useState(
    initial?.publishedDate ? initial.publishedDate.substring(0, 10) : ''
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId || '');

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      bookId: initial?.bookId || 0,
      title,
      author,
      publishedDate: publishedDate
        ? new Date(publishedDate).toISOString()
        : new Date().toISOString(),
      categoryId: Number(categoryId),
    };
    onSave(payload);
  };

  return (
    <form className="row g-3" onSubmit={submit}>
      <div className="col-md-6">
        <label className="form-label">Title</label>
        <input
          className="form-control"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="col-md-6">
        <label className="form-label">Author</label>
        <input
          className="form-control"
          value={author}
          onChange={e => setAuthor(e.target.value)}
        />
      </div>
      <div className="col-md-6">
        <label className="form-label">Published Date</label>
        <input
          type="date"
          className="form-control"
          value={publishedDate}
          onChange={e => setPublishedDate(e.target.value)}
          required
        />
      </div>
      <div className="col-md-6">
        <label className="form-label">Category</label>
        <select
          className="form-select"
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
          required
        >
          <option value="" disabled>Select category</option>
          {categories.map(c => (
            <option key={c.categoryId} value={c.categoryId}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="col-12 d-flex gap-2">
        <button type="submit" className="btn btn-primary">
          {initial ? 'Update' : 'Create'}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}












