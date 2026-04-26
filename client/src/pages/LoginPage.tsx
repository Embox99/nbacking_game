import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="min-h-[calc(100vh-57px)] flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <h1 className="text-lg font-medium tracking-widest uppercase text-center mb-8" style={{ color: 'var(--text-secondary)' }}>
            Sign In
          </h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input className="input-field" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            <input className="input-field" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            <button className="btn-primary mt-2" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-xs mt-6" style={{ color: 'var(--text-dim)' }}>
            No account?{' '}
            <Link to="/register" className="transition-colors hover:opacity-80" style={{ color: 'var(--accent)' }}>Register</Link>
          </p>
        </div>
      </div>
  );
}