import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SA_GENRES = ['Amapiano', 'Gqom', 'Hip-Hop', 'Afrohouse', 'Maskandi', 'Kwaito', 'SA Gospel', 'Afrobeats'];

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '', artist_name: '' });
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setBusy(true);
    try {
      await register(form.email, form.password, form.artist_name);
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
        <Link to="/" className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
          <span className="font-display text-white text-xl tracking-widest">MZANSI EPK</span>
        </Link>

        <div className="card p-8">
          <div className="section-tag mb-2">Free to start</div>
          <h1 className="font-display text-white text-4xl mb-2">CREATE YOUR EPK</h1>
          <p className="text-white/30 text-sm font-body mb-6">No credit card required.</p>

          {/* Genre pills for context */}
          <div className="flex flex-wrap gap-2 mb-6">
            {SA_GENRES.map(g => (
              <span key={g} className="genre-pill text-[#F5C518] border-[#F5C518]/30">{g}</span>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">
                Artist / Stage Name
              </label>
              <input type="text" required value={form.artist_name}
                onChange={e => set('artist_name', e.target.value)}
                className="input-field" placeholder="e.g. DJ Maphorisa" />
            </div>
            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">Email</label>
              <input type="email" required value={form.email}
                onChange={e => set('email', e.target.value)}
                className="input-field" placeholder="you@email.co.za" />
            </div>
            <div>
              <label className="text-white/40 text-xs font-mono uppercase tracking-widest block mb-2">
                Password <span className="text-white/20 normal-case">(min 8 characters)</span>
              </label>
              <input type="password" required value={form.password}
                onChange={e => set('password', e.target.value)}
                className="input-field" placeholder="••••••••" />
            </div>
            {error && <p className="text-[#FF4D1C] text-xs font-mono">{error}</p>}
            <button type="submit" disabled={busy} className="btn-gold w-full py-3 mt-2">
              {busy ? 'Creating your EPK…' : 'Create Free EPK'}
            </button>
          </form>
        </div>

        <p className="text-center text-white/30 text-sm mt-5 font-body">
          Already have an account?{' '}
          <Link to="/login" className="text-[#F5C518] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
