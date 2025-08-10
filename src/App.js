import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

// Data pages
import BooksList from './components/BooksList';
import CategoriesList from './components/CategoriesList';
import MembersList from './components/MembersList';
import LoansList from './components/LoansList';

// Auth / librarian
import Login from './components/Login';
import Register from './components/Register';
import Librarian from './components/Librarian';

// If you later add a ProtectedRoute, you can wrap the protected pages
// import ProtectedRoute from './components/ProtectedRoute';

function Home() {
  return (
    <div>
      <h2>Welcome to the Library Management System</h2>
      <p>Use the navigation to explore Books, Categories, Members, and Loans.</p>
    </div>
  );
}

function App() {
  return (
    <Router>
      <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link to="/">Home</Link>
        <Link to="/books">Books</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/members">Members</Link>
        <Link to="/loans">Loans</Link>
        <Link to="/librarian">Librarian</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </nav>

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<BooksList />} />
        <Route path="/categories" element={<CategoriesList />} />
        <Route path="/members" element={<MembersList />} />
        <Route path="/loans" element={<LoansList />} />
        <Route path="/login" element={<Login />} />

        {/* For now these are public.
           If you add ProtectedRoute later, wrap like:
           <Route path="/librarian" element={<ProtectedRoute><Librarian /></ProtectedRoute>} />
           <Route path="/register"  element={<ProtectedRoute><Register /></ProtectedRoute>} />
        */}
        <Route path="/librarian" element={<Librarian />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;

