import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

export default function Register() {
  const { register } = useContext(CartContext);
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register(name, email, phone, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
      {/* Decorative background blobs */}
      <div className="fixed top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-secondary/5 blur-[150px] pointer-events-none" />
      <div className="fixed bottom-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-tertiary/5 blur-[120px] pointer-events-none" />

      <div className="glass-panel-strong w-full max-w-md p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in-up relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="font-display-lg text-[28px] font-extrabold text-secondary inline-block mb-3">GutShoes</Link>
          <h1 className="font-display-lg text-[22px] font-extrabold text-on-surface">Join the Collective</h1>
          <p className="text-sm text-on-surface-variant mt-1 font-body-md">Create an account to track your orders and shop easily.</p>
        </div>

        {error && (
          <div className="text-[12px] text-error font-bold bg-error/5 p-3 rounded-xl border border-error/10 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
              placeholder="Jane Doe" 
              required
            />
          </div>
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
              placeholder="jane@example.com" 
              required
            />
          </div>
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Phone Number</label>
            <input 
              type="text" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-white/80 border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm transition-all font-body-md placeholder:text-on-surface-variant/40" 
              placeholder="08123456789" 
              required
            />
          </div>
          <div>
            <label className="block font-label-sm text-[11px] text-on-surface-variant mb-1.5 uppercase tracking-wider">Password (Min. 8 chars)</label>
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
            className="w-full bg-secondary text-white font-bold py-3.5 rounded-xl transition-all glow-button active:scale-95 flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 text-[15px] font-headline-md mt-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                CREATING ACCOUNT...
              </>
            ) : (
              'REGISTER'
            )}
          </button>
        </form>

        <p className="text-[13px] text-on-surface-variant text-center mt-6 font-body-md">
          Already have an account? <Link to="/login" className="text-secondary font-bold hover:underline">Login here</Link>
        </p>
      </div>
    </main>
  );
}
