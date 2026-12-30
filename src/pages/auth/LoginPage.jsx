import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, ArrowRight, ArrowLeft, Lock, Mail } from 'lucide-react';
import Swal from 'sweetalert2';

const PARTICLES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  size: (i % 4) + 3,
  left: `${(i * 5.5 + 4) % 95}%`,
  top: `${(i * 7.2 + 8) % 90}%`,
  duration: `${(i % 5) + 4.5}s`,
  delay: `${(i % 4) * 0.8}s`,
}));

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

  if (user) {
    if (user.role === 'client') return <Navigate to="/client-portal" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const err = {};
    if (!email) err.email = 'Email Address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err.email = 'Please enter a valid email';
    if (!password) err.password = 'Password is required';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const userData = await login(email, password);
      await Swal.fire({
        icon: 'success',
        title: `Welcome back, ${userData.name}!`,
        text: `Role: ${userData.role?.toUpperCase()}`,
        timer: 1500,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      const target = userData?.role === 'client' ? '/client-portal' : '/dashboard';
      navigate(target);
    } catch (err) {
      const msg = err.response?.data?.message || (err.message?.includes('Network Error') || !err.response
        ? 'Cannot reach backend server. Please verify backend is running on http://localhost:5000'
        : 'Login failed. Please verify email and password.');
      Swal.fire({ icon: 'error', title: 'Authentication Failed', text: msg, confirmButtonColor: '#3452FF' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        minHeight: '100vh',
        width: '100%',
        background: '#07090F',
        position: 'relative',
        overflowX: 'hidden',
        overflowY: 'auto',
        fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        .login-glass-card {
          padding: 58px 46px 50px;
        }
        @media (max-width: 480px) {
          .login-glass-card {
            padding: 48px 20px 32px;
            border-radius: 20px !important;
          }
        }
        @keyframes floatUp {
          0% { transform: translateY(0px) scale(0.8); opacity: 0.15; }
          50% { transform: translateY(-45px) scale(1.2); opacity: 0.75; }
          100% { transform: translateY(-90px) scale(0.8); opacity: 0.15; }
        }
        @keyframes gentleDrift1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(60px, -45px) scale(1.12); }
        }
        @keyframes gentleDrift2 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(-70px, 50px) scale(1.15); }
        }
        @keyframes gentleDrift3 {
          0%, 100% { transform: translate(0px, 0px) scale(0.95); }
          50% { transform: translate(45px, 60px) scale(1.18); }
        }
        .back-home-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #C7D2FE;
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 700;
          padding: 9px 22px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(52, 82, 255, 0.35);
          border-radius: 20px;
          transition: all 0.25s ease;
          cursor: pointer;
          position: relative;
          z-index: 50;
        }
        .back-home-btn:hover {
          background: rgba(52, 82, 255, 0.22);
          color: #FFFFFF;
          border-color: #6382FF;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(52, 82, 255, 0.35);
        }
      `}</style>

      {/* Cyberpunk / SaaS Mathematical Graph Grid */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.09,
        backgroundImage: `
          linear-gradient(to right, rgba(52, 82, 255, 0.2) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(52, 82, 255, 0.2) 1px, transparent 1px)
        `,
        backgroundSize: '36px 36px',
        maskImage: 'radial-gradient(ellipse 90% 70% at 50% 50%, #000 50%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 50%, #000 50%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Interactive Cursor Spotlight Aura */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 600,
        height: 600,
        transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)`,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(52, 82, 255, 0.18) 0%, rgba(6, 182, 212, 0.06) 45%, transparent 70%)',
        filter: 'blur(70px)',
        pointerEvents: 'none',
        zIndex: 1,
        transition: 'transform 0.12s ease-out, opacity 0.3s ease',
        opacity: mousePos.x === -1000 ? 0 : 1,
      }} />

      {/* Soft Ambient Floating Depth Blobs (Gentle, Non-Intrusive) */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
        {/* Soft Mint Orb */}
        <div style={{
          position: 'absolute',
          top: '15%',
          left: '22%',
          width: 380,
          height: 380,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(52, 82, 255, 0.22) 0%, rgba(52, 82, 255, 0.08) 60%, transparent 75%)',
          filter: 'blur(65px)',
          animation: 'gentleDrift1 14s ease-in-out infinite',
        }} />

        {/* Soft Cyan Orb */}
        <div style={{
          position: 'absolute',
          bottom: '15%',
          right: '20%',
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(52, 82, 255, 0.18) 0%, rgba(36, 64, 235, 0.06) 60%, transparent 75%)',
          filter: 'blur(70px)',
          animation: 'gentleDrift2 18s ease-in-out infinite',
        }} />

        {/* Soft Deep Emerald Accent Orb */}
        <div style={{
          position: 'absolute',
          top: '45%',
          right: '32%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 130, 255, 0.18) 0%, transparent 70%)',
          filter: 'blur(55px)',
          animation: 'gentleDrift3 12s ease-in-out infinite',
        }} />
      </div>

      {/* Floating Micro-Particles */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2 }}>
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: '#6382FF',
              boxShadow: '0 0 10px #3452FF, 0 0 20px #2440EB',
              animation: `floatUp ${p.duration} infinite ease-in-out ${p.delay}`,
            }}
          />
        ))}
      </div>

      {/* Centered Login Container */}
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 520 }}>
        {/* Back to Home Button */}
        <div style={{ textAlign: 'center', marginBottom: 42, position: 'relative', zIndex: 50 }}>
          <Link
            to="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="back-home-btn"
          >
            <ArrowLeft size={16} /> Back to Home Page
          </Link>
        </div>

        {/* Luxury Glassmorphic Enterprise Login Card */}
        <div className="login-glass-card" style={{
          position: 'relative',
          borderRadius: 26,
          background: 'linear-gradient(180deg, rgba(11, 16, 32, 0.92) 0%, rgba(7, 9, 15, 0.96) 100%)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          border: '1px solid rgba(99, 130, 255, 0.35)',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.85), 0 0 50px rgba(52, 82, 255, 0.18)',
          color: '#FFFFFF',
        }}>
          {/* Subtle Top Rim Highlight Bar */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: '20%',
            right: '20%',
            height: 2,
            background: 'linear-gradient(90deg, transparent 0%, #3452FF 50%, transparent 100%)',
            borderRadius: '2px 2px 0 0',
          }} />

          {/* Logo Badge at Top */}
          <div style={{
            position: 'absolute',
            top: -28,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0B1020',
            borderRadius: 18,
            padding: '9px 18px',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.7), 0 0 22px rgba(52, 82, 255, 0.35)',
            border: '1.5px solid rgba(99, 130, 255, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <img src="/logo-light.png" alt="HiveRift CRM" style={{ height: 28, width: 'auto', filter: 'drop-shadow(0 0 8px rgba(52, 82, 255, 0.45))' }} />
          </div>

          {/* Form Header */}
          <div style={{ textAlign: 'center', marginTop: 12, marginBottom: 34 }}>
            <h2 style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF', margin: 0, letterSpacing: '-0.025em' }}>
              Welcome back
            </h2>
            <p style={{ fontSize: 14.5, color: 'rgba(255, 255, 255, 0.65)', margin: '8px 0 0', fontWeight: 500 }}>
              Sign in to your HiveRift <span style={{ color: '#6382FF', fontWeight: 700 }}>CRM</span>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} noValidate>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: 'rgba(255, 255, 255, 0.9)', marginBottom: 8 }}>
                Email Address <span style={{ color: '#F87171' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="#6382FF" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="email"
                  style={{
                    width: '100%',
                    height: 54,
                    paddingLeft: 46,
                    paddingRight: 16,
                    fontSize: 15,
                    fontWeight: 500,
                    color: '#FFFFFF',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: errors.email ? '1.5px solid #EF4444' : '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s ease',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#3452FF';
                    e.target.style.background = 'rgba(52, 82, 255, 0.08)';
                    e.target.style.boxShadow = '0 0 16px rgba(52, 82, 255, 0.28)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.email ? '#EF4444' : 'rgba(255, 255, 255, 0.14)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.04)';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="name@company.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: null })); }}
                />
              </div>
              {errors.email && <div style={{ fontSize: 12, color: '#F87171', marginTop: 5, fontWeight: 600 }}>{errors.email}</div>}
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: 'rgba(255, 255, 255, 0.9)', marginBottom: 8 }}>
                Password <span style={{ color: '#F87171' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="#6382FF" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  style={{
                    width: '100%',
                    height: 54,
                    paddingLeft: 46,
                    paddingRight: 48,
                    fontSize: 15,
                    fontWeight: 500,
                    color: '#FFFFFF',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: errors.password ? '1.5px solid #EF4444' : '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: 14,
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s ease',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#3452FF';
                    e.target.style.background = 'rgba(52, 82, 255, 0.08)';
                    e.target.style.boxShadow = '0 0 16px rgba(52, 82, 255, 0.28)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.password ? '#EF4444' : 'rgba(255, 255, 255, 0.14)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.04)';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Enter password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: null })); }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute',
                    right: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'rgba(255, 255, 255, 0.55)',
                    padding: 0,
                    display: 'flex',
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#6382FF'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.55)'}
                >
                  {showPass ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {errors.password && <div style={{ fontSize: 12, color: '#F87171', marginTop: 5, fontWeight: 600 }}>{errors.password}</div>}
            </div>

            {/* Remember Me & Live Status Row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 30,
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                fontSize: 13.5,
                color: 'rgba(255, 255, 255, 0.75)',
                cursor: 'pointer',
                userSelect: 'none',
              }}>
                <input
                  type="checkbox"
                  defaultChecked
                  style={{
                    width: 17,
                    height: 17,
                    accentColor: '#3452FF',
                    borderRadius: 4,
                    cursor: 'pointer',
                  }}
                />
                <span>Remember this device</span>
              </label>
              <span style={{ fontSize: 12.5, color: '#6382FF', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3452FF', boxShadow: '0 0 6px #3452FF' }} />
                Secure Portal
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                height: 54,
                background: 'linear-gradient(135deg, #3452FF 0%, #2440EB 100%)',
                color: '#FFFFFF',
                border: '1px solid rgba(147, 197, 253, 0.45)',
                borderRadius: 14,
                fontSize: 16,
                fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'all 0.25s ease',
                boxShadow: '0 8px 26px rgba(52, 82, 255, 0.42)',
                opacity: loading ? 0.7 : 1,
              }}
              onMouseEnter={e => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(52, 82, 255, 0.58)';
                }
              }}
              onMouseLeave={e => {
                if (!loading) {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 8px 26px rgba(52, 82, 255, 0.42)';
                }
              }}
            >
              {loading ? 'Authenticating...' : (
                <>Sign In to CRM <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>

        {/* Bottom Platform Notice */}
        <div style={{
          textAlign: 'center',
          marginTop: 24,
          fontSize: 12,
          color: 'rgba(255, 255, 255, 0.4)',
        }}>
          © {new Date().getFullYear()} HiveRift CRM. All rights reserved.
        </div>
      </div>
    </div>
  );
}
