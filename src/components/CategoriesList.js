import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5192/api';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function CategoriesList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null); // category

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/categories`);
      if (!res.ok) throw new Error('Failed to fetch categories');
      setCategories(await res.json());
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startCreate = () => { setEditing(null); setShowForm(true); };
  const startEdit = (cat) => { setEditing(cat); setShowForm(true); };
  const cancel = () => { setShowForm(false); setEditing(null); };

  const save = async (payload) => {
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/categories/${editing.categoryId}`, {
          method: 'PUT',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update category');
      } else {
        const res = await fetch(`${API_BASE}/categories`, {
          method: 'POST',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create category');
      }
      cancel();
      await load();
    } catch (e) {
      alert(e.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      const res = await fetch(`${API_BASE}/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete category');
      await load();
    } catch (e) {
      alert(e.message || 'Delete failed');
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="m-0">Categories</h2>
        {!showForm && (
          <button className="btn btn-success" onClick={startCreate}>
            + Add Category
          </button>
        )}
      </div>

      {loading && <p className="text-muted">Loading categories...</p>}
      {!!error && <div className="alert alert-danger">{error}</div>}

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <CategoryForm initial={editing} onCancel={cancel} onSave={save} />
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>#ID</th>
                <th>Name</th>
                <th style={{ width: 180 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.categoryId}>
                  <td>{c.categoryId}</td>
                  <td>{c.name}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(c)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={()=>remove(c.categoryId)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center text-muted">No categories found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CategoryForm({ initial, onCancel, onSave }) {
  const [name, setName] = useState(initial?.name || '');

  const submit = (e) => {
    e.preventDefault();
    onSave({ categoryId: initial?.categoryId || 0, name });
  };

  return (
    <form className="row g-3" onSubmit={submit}>
      <div className="col-md-6">
        <label className="form-label">Name</label>
        <input className="form-control" value={name} onChange={e=>setName(e.target.value)} required />
      </div>
      <div className="col-12 d-flex gap-2">
        <button type="submit" className="btn btn-primary">
          {initial ? 'Update' : 'Create'}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}



