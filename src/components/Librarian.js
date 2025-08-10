import React, { useEffect, useState } from 'react';

function Librarian() {
  const [counts, setCounts]   = useState({ books: 0, categories: 0, members: 0, loans: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    // fetch all four in parallel
    Promise.all([
      fetch('http://localhost:5192/api/books').then(r => { if (!r.ok) throw new Error('books'); return r.json(); }),
      fetch('http://localhost:5192/api/categories').then(r => { if (!r.ok) throw new Error('categories'); return r.json(); }),
      fetch('http://localhost:5192/api/members').then(r => { if (!r.ok) throw new Error('members'); return r.json(); }),
      fetch('http://localhost:5192/api/loans').then(r => { if (!r.ok) throw new Error('loans'); return r.json(); }),
    ])
    .then(([books, categories, members, loans]) => {
      setCounts({
        books: books.length || 0,
        categories: categories.length || 0,
        members: members.length || 0,
        loans: loans.length || 0
      });
      setLoading(false);
    })
    .catch(err => {
      setError(`Failed to fetch ${err.message || 'data'}`);
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="text-muted">Loading dashboard...</p>;
  if (error)   return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">📊 Librarian Dashboard</h2>

      <div className="row g-3">
        <div className="col-md-3 col-sm-6">
          <div className="card text-center border-primary">
            <div className="card-body">
              <h5 className="card-title">Books</h5>
              <p className="display-6 text-primary fw-bold">{counts.books}</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card text-center border-success">
            <div className="card-body">
              <h5 className="card-title">Categories</h5>
              <p className="display-6 text-success fw-bold">{counts.categories}</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card text-center border-warning">
            <div className="card-body">
              <h5 className="card-title">Members</h5>
              <p className="display-6 text-warning fw-bold">{counts.members}</p>
            </div>
          </div>
        </div>

        <div className="col-md-3 col-sm-6">
          <div className="card text-center border-danger">
            <div className="card-body">
              <h5 className="card-title">Loans</h5>
              <p className="display-6 text-danger fw-bold">{counts.loans}</p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-muted">Use the navigation to view and manage details.</p>
    </div>
  );
}

export default Librarian;


