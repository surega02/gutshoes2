import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export default function Login() {
  const { login } = useContext(CartContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
      {/* Decorative background blobs */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-secondary/5 blur-[150px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-tertiary/5 blur-[120px] pointer-events-none" />
      
      <div className="glass-panel-strong w-full max-w-md p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in-up relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="font-display-lg text-[28px] font-extrabold text-secondary inline-block mb-3">GutShoes</Link>
          <h1 className="font-display-lg text-[22px] font-extrabold text-on-surface">Welcome Back</h1>
          <p className="text-sm text-on-surface-variant mt-1 font-body-md">Access your account to manage orders and grails.</p>
        </div>

        {error && (
          <div className="text-[12px] text-error font-bold bg-error/5 p-3 rounded-xl border border-error/10 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
              placeholder="admin@gutshoes.com" 
              required
            />
          </div>
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
              placeholder="••••••••" 
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-secondary text-white font-bold py-3.5 rounded-xl transition-all glow-button active:scale-95 flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 text-[15px] font-headline-md"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                LOGGING IN...
              </>
            ) : (
              'LOGIN'
            )}
          </button>
        </form>

        <p className="text-[13px] text-on-surface-variant text-center mt-6 font-body-md">
          Don't have an account? <Link to="/register" className="text-secondary font-bold hover:underline">Register here</Link>
        </p>

        <div className="mt-6 border-t border-on-surface/5 pt-4">
          <p className="text-[10px] text-on-surface-variant/70 font-label-sm text-center leading-relaxed">
            Demo: <span className="font-bold text-on-surface-variant">admin@gutshoes.com</span> or <span className="font-bold text-on-surface-variant">buyer@example.com</span> (Password: <span className="font-bold text-on-surface-variant">password</span>)
          </p>
        </div>
      </div>
    </main>
  );
}
