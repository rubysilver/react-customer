import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/authContext';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? '/';
  const sessionMessage = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = await login(email, password);
    if (!err) navigate(from, { replace: true });
  };

  return (
    <div className="auth-card">
      <h1 className="page-title">Login</h1>
      <form onSubmit={handleSubmit}>
        {sessionMessage && <div className="alert alert-info mb-3">{sessionMessage}</div>}
        {error && <div className="alert alert-danger mb-3">{error}</div>}
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" required />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required />
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in…' : 'Login'}
          </button>
          <Link className="btn btn-outline-secondary" to="/register">Register instead</Link>
        </div>
      </form>
    </div>
  );
}
