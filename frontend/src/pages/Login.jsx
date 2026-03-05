import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      nav('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 grid-bg">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
          <span className="font-display text-white text-xl tracking-widest">MZANSI EPK</span>
        </Link>

        <div className="card p-8">
          <div className="section-tag mb-2">Welcome back</div>
          <h1 className="font-display text-white text-4xl mb-6">LOG IN</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">Email</label>
              <input type="email" required value={form.email}
                onChange={e => set('email', e.target.value)}
                className="input-field" placeholder="your@email.com" />
            </div>
            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">Password</label>
              <input type="password" required value={form.password}
                onChange={e => set('password', e.target.value)}
                className="input-field" placeholder="••••••••" />
            </div>
            {error && <p className="text-[#FF4D1C] text-xs font-mono">{error}</p>}
            <button type="submit" disabled={busy} className="btn-gold w-full py-3 mt-2">
              {busy ? 'Logging in…' : 'Log In'}
            </button>
          </form>
        </div>

        <p className="text-center text-white/30 text-sm mt-5 font-body">
          No account yet?{' '}
          <Link to="/register" className="text-[#F5C518] hover:underline">Create one free</Link>
        </p>
      </div>
    </div>
  );
}
