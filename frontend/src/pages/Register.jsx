import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { UserPlus, Mail, Lock, User, AlertCircle } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.name);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ 
      backgroundColor: '#F5F1E8',
      backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(156, 175, 136, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(224, 120, 86, 0.1) 0%, transparent 50%)'
    }}>
      <div className="w-full max-w-md p-10 soft-shadow rounded-3xl" style={{ backgroundColor: '#FFFCF7' }}>
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 organic-blob" style={{ background: 'linear-gradient(135deg, #E07856 0%, #C67B5C 100%)' }}>
            <UserPlus className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-light tracking-wider mb-2" style={{ color: '#4A4238' }}>
            join us
          </h1>
          <p className="font-light" style={{ color: '#B39B8D' }}>
            Start preserving your memories
          </p>
        </div>

        {error && (
          <div className="rounded-2xl p-4 mb-6 flex items-start gap-3" style={{ backgroundColor: '#FFF0ED', border: '1px solid #E07856' }}>
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#E07856' }} strokeWidth={1.5} />
            <p className="text-sm font-light" style={{ color: '#C67B5C' }}>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-light mb-2 tracking-wide" style={{ color: '#4A4238' }}>
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none transition font-light"
                style={{ 
                  backgroundColor: '#F5F1E8',
                  color: '#4A4238',
                  border: '1px solid transparent'
                }}
                onFocus={(e) => e.target.style.border = '1px solid #9CAF88'}
                onBlur={(e) => e.target.style.border = '1px solid transparent'}
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-light mb-2 tracking-wide" style={{ color: '#4A4238' }}>
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none transition font-light"
                style={{ 
                  backgroundColor: '#F5F1E8',
                  color: '#4A4238',
                  border: '1px solid transparent'
                }}
                onFocus={(e) => e.target.style.border = '1px solid #9CAF88'}
                onBlur={(e) => e.target.style.border = '1px solid transparent'}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-light mb-2 tracking-wide" style={{ color: '#4A4238' }}>
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none transition font-light"
                style={{ 
                  backgroundColor: '#F5F1E8',
                  color: '#4A4238',
                  border: '1px solid transparent'
                }}
                onFocus={(e) => e.target.style.border = '1px solid #9CAF88'}
                onBlur={(e) => e.target.style.border = '1px solid transparent'}
                placeholder="••••••••"
                minLength={6}
              />
            </div>
            <p className="mt-1 text-sm font-light" style={{ color: '#B39B8D' }}>At least 6 characters</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl font-light tracking-wide transition disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ 
              background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)',
              color: '#FFFCF7'
            }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="font-light" style={{ color: '#B39B8D' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-normal hover:opacity-80 transition" style={{ color: '#7A8450' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
