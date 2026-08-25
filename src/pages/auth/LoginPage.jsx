import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Lock, Mail, TrendingUp, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';

// 18 Floating Background Particles
const PARTICLES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  size: (i % 4) + 3, // 3px to 6px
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

  if (user) return <Navigate to="/dashboard" replace />;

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
        iconColor: '#016139',
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please verify email and password.';
      Swal.fire({ icon: 'error', title: 'Authentication Failed', text: msg, confirmButtonColor: '#016139' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      background: 'radial-gradient(circle at 60% 40%, #032E1F 0%, #011B12 50%, #000E08 100%)',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      boxSizing: 'border-box',
    }}>
      {/* Dynamic Keyframe Animations */}
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0px) scale(0.8); opacity: 0.15; }
          50% { transform: translateY(-45px) scale(1.2); opacity: 0.75; }
          100% { transform: translateY(-90px) scale(0.8); opacity: 0.15; }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.65; transform: scale(1.08); }
        }
        @keyframes floatDashboard {
          0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
          50% { transform: translateY(-12px) rotate(1deg); }
        }
        @keyframes orbitSpin {
          0% { transform: rotate(0deg); opacity: 0.7; }
          50% { transform: rotate(180deg); opacity: 0.95; }
          100% { transform: rotate(360deg); opacity: 0.7; }
        }
        @keyframes cardEntrance {
          0% { opacity: 0; transform: translateY(28px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @keyframes featureFadeIn {
          0% { opacity: 0; transform: translateX(-18px); }
          100% { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* A. Plus-Cross Grid Background Overlay matching reference */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.12,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%2310B981' fill-opacity='1'%3E%3Cpath d='M19 19v-6h2v6h6v2h-6v6h-2v-6h-6v-2h6z'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        pointerEvents: 'none',
      }} />

      {/* B. Ambient Emerald Radial Glows */}
      {/* Top Right Glow behind Login Card */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '15%',
        width: 540,
        height: 540,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, rgba(1, 97, 57, 0.08) 55%, transparent 75%)',
        filter: 'blur(60px)',
        animation: 'glowPulse 8s infinite ease-in-out',
        pointerEvents: 'none',
      }} />

      {/* Bottom Left Glow behind Illustration */}
      <div style={{
        position: 'absolute',
        bottom: '5%',
        left: '10%',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.06) 60%, transparent 80%)',
        filter: 'blur(55px)',
        animation: 'glowPulse 10s infinite ease-in-out 2s',
        pointerEvents: 'none',
      }} />

      {/* C. Floating Glowing Green Particles */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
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
              background: '#34D399',
              boxShadow: '0 0 10px #10B981, 0 0 20px #059669',
              animation: `floatUp ${p.duration} infinite ease-in-out ${p.delay}`,
            }}
          />
        ))}
      </div>

      {/* D. Hexagonal Lattice Grid in Bottom Left */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        width: 260,
        height: 220,
        opacity: 0.22,
        pointerEvents: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='97' viewBox='0 0 56 97' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M28 0l28 16v32L28 64 0 48V16zm0 97l28-16V49L28 33 0 49v32z' fill='none' stroke='%2310B981' stroke-width='1.2'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
      }} />

      {/* E. Main Content Container Layout - PERFECTLY CENTERED ON SCREEN */}
      <div style={{
        width: '100%',
        maxWidth: 1100,
        display: 'flex',
        alignItems: 'center',
        justify: 'space-between',
        position: 'relative',
        zIndex: 10,
        gap: 40,
        margin: '0 auto',
      }}>
        {/* ========================================================================= */}
        {/* LEFT MARKETING SECTION                                                    */}
        {/* ========================================================================= */}
        <div style={{ flex: '1 1 460px', color: '#ffffff', maxWidth: 520, position: 'relative' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
            <img
              src="/logo.png"
              alt="HiveRift Logo"
              style={{
                height: 76,
                width: 'auto',
                maxWidth: 290,
                objectFit: 'contain',
                display: 'block',
                filter: 'drop-shadow(0 0 16px rgba(16, 185, 129, 0.45))',
              }}
            />
          </div>

          {/* Main Headline */}
          <h1 style={{
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.12,
            margin: '0 0 16px 0',
            letterSpacing: '-1.2px',
            color: '#FFFFFF',
          }}>
            Manage your business,
            <span style={{
              display: 'block',
              background: 'linear-[#10B981]',
              backgroundImage: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginTop: 4,
            }}>
              the smart way.
            </span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: 15.5,
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.78)',
            marginBottom: 32,
            fontWeight: 400,
            maxWidth: 480,
          }}>
            From lead to renewal — track every step of your business cycle in one powerful platform.
          </p>

          {/* 3 Staggered Feature Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 38 }}>
            {[
              {
                icon: TrendingUp,
                title: 'Complete Lead Lifecycle',
                desc: 'Track leads from inquiry to deal won',
                delay: '0.2s',
              },
              {
                icon: Layers,
                title: 'Project Management',
                desc: 'Assign, track, and deliver projects',
                delay: '0.35s',
              },
              {
                icon: RefreshCw,
                title: 'Smart Renewals',
                desc: 'Never miss a service renewal',
                delay: '0.5s',
              },
            ].map((f, idx) => {
              const IconComp = f.icon;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    animation: `featureFadeIn 0.6s ease-out ${f.delay} forwards`,
                    opacity: 0,
                  }}
                >
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'rgba(2, 44, 28, 0.75)',
                    border: '1.5px solid #10B981',
                    boxShadow: '0 0 15px rgba(16, 185, 129, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    flexShrink: 0,
                  }}>
                    <IconComp size={20} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.2px' }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.68)', marginTop: 2 }}>{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Glass CRM Analytics Dashboard Illustration + Orbit Ring */}
          <div style={{ position: 'relative', width: '100%', maxWidth: 390, marginTop: 10 }}>
            {/* Glowing Elliptical Orbit Data Ring */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 380,
              height: 140,
              marginTop: -70,
              marginLeft: -190,
              borderRadius: '50%',
              border: '2px solid rgba(16, 185, 129, 0.8)',
              boxShadow: '0 0 25px rgba(16, 185, 129, 0.5), inset 0 0 15px rgba(16, 185, 129, 0.3)',
              transform: 'rotateX(70deg)',
              animation: 'orbitSpin 12s linear infinite',
              pointerEvents: 'none',
              zIndex: 1,
            }} />

            {/* Floating Glass Dashboard Illustration Panel */}
            <div style={{
              position: 'relative',
              zIndex: 2,
              background: 'linear-gradient(135deg, rgba(3, 35, 24, 0.92) 0%, rgba(1, 20, 13, 0.95) 100%)',
              border: '1.5px solid rgba(16, 185, 129, 0.45)',
              borderRadius: 20,
              padding: '16px 18px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(16, 185, 129, 0.25)',
              backdropFilter: 'blur(12px)',
              animation: 'floatDashboard 6s infinite ease-in-out',
            }}>
              {/* Header bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, borderBottom: '1px solid rgba(16, 185, 129, 0.2)', paddingBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444' }} />
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#F59E0B' }} />
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                </div>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#10B981', padding: '2px 8px', borderRadius: 12, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                  LIVE CRM ANALYTICS
                </div>
              </div>

              {/* Layout grid inside illustration */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 12, alignItems: 'center' }}>
                {/* Left Mini Chart */}
                <div style={{ background: 'rgba(2, 22, 15, 0.8)', borderRadius: 12, padding: 10, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#A7F3D0' }}>Revenue Growth</span>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#10B981' }}>+48%</span>
                  </div>
                  <svg width="100%" height="45" viewBox="0 0 160 45" fill="none">
                    <path d="M0 38 L30 28 L60 32 L90 18 L120 22 L160 8 L160 45 L0 45 Z" fill="url(#illustGrad)" />
                    <path d="M0 38 L30 28 L60 32 L90 18 L120 22 L160 8" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="160" cy="8" r="3.5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.5" />
                    <defs>
                      <linearGradient id="illustGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                {/* Right Donut Ring & Metrics */}
                <div style={{ background: 'rgba(2, 22, 15, 0.8)', borderRadius: 12, padding: 10, border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="44" height="44" viewBox="0 0 44 44">
                    <circle cx="22" cy="22" r="16" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="5" fill="none" />
                    <circle cx="22" cy="22" r="16" stroke="#10B981" strokeWidth="5" fill="none" strokeDasharray="100" strokeDashoffset="28" strokeLinecap="round" />
                  </svg>
                  <span style={{ fontSize: 9.5, fontWeight: 800, color: '#10B981', marginTop: 4 }}>82% DEALS WON</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT LOGIN CARD                                                          */}
        {/* ========================================================================= */}
        <div style={{
          width: '100%',
          maxWidth: 450,
          minHeight: 520,
          background: '#FFFFFF',
          borderRadius: 28,
          padding: '58px 40px 46px 40px',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.6), 0 0 50px rgba(16, 185, 129, 0.22)',
          position: 'relative',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justify: 'space-between',
          animation: 'cardEntrance 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}>
          {/* Floating Circular HR Logo Badge Overlapping Top Edge */}
          <div style={{
            position: 'absolute',
            top: -42,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 84,
            height: 84,
            borderRadius: '50%',
            background: '#FFFFFF',
            border: '2.5px solid #10B981',
            boxShadow: '0 0 35px rgba(16, 185, 129, 0.8), 0 10px 25px rgba(0,0,0,0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 6,
            boxSizing: 'border-box',
            overflow: 'hidden',
            zIndex: 20,
          }}>
            <img
              src="/logo.png"
              alt="HiveRift Logo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>

          {/* Card Header Title */}
          <div style={{ marginBottom: 34, textAlign: 'left', marginTop: 8 }}>
            <h2 style={{
              fontSize: 30,
              fontWeight: 900,
              color: '#0F172A',
              margin: '0 0 8px 0',
              letterSpacing: '-0.6px',
            }}>
              Welcome back
            </h2>
            <p style={{
              fontSize: 14.5,
              color: '#64748B',
              margin: 0,
              fontWeight: 500,
            }}>
              Sign in to your HiveRift account
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin}>
            {/* Email Address Field */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 8 }}>
                Email Address <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={19} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  type="email"
                  style={{
                    width: '100%',
                    height: 52,
                    paddingLeft: 44,
                    paddingRight: 16,
                    fontSize: 14.5,
                    fontWeight: 500,
                    color: '#0F172A',
                    background: '#FFFFFF',
                    border: errors.email ? '1.5px solid #EF4444' : '1px solid #CBD5E1',
                    borderRadius: 12,
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#016139';
                    e.target.style.boxShadow = '0 0 0 3.5px rgba(16, 185, 129, 0.16)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.email ? '#EF4444' : '#CBD5E1';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: null })); }}
                />
              </div>
              {errors.email && <div style={{ fontSize: 12, color: '#EF4444', marginTop: 6, fontWeight: 600 }}>{errors.email}</div>}
            </div>

            {/* Password Field */}
            <div style={{ marginBottom: 32 }}>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 8 }}>
                Password <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={19} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  style={{
                    width: '100%',
                    height: 52,
                    paddingLeft: 44,
                    paddingRight: 48,
                    fontSize: 14.5,
                    fontWeight: 500,
                    color: '#0F172A',
                    background: '#FFFFFF',
                    border: errors.password ? '1.5px solid #EF4444' : '1px solid #CBD5E1',
                    borderRadius: 12,
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#016139';
                    e.target.style.boxShadow = '0 0 0 3.5px rgba(16, 185, 129, 0.16)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = errors.password ? '#EF4444' : '#CBD5E1';
                    e.target.style.boxShadow = 'none';
                  }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: null })); }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute',
                    right: 15,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#94A3B8',
                    padding: 0,
                    display: 'flex',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#016139'}
                  onMouseLeave={e => e.currentTarget.style.color = '#94A3B8'}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <div style={{ fontSize: 12, color: '#EF4444', marginTop: 6, fontWeight: 600 }}>{errors.password}</div>}
            </div>

            {/* Premium Emerald Sign In CTA Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                height: 54,
                background: 'linear-gradient(135deg, #016139 0%, #014D2E 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 14,
                fontSize: 16,
                fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: 10,
                transition: 'all 0.2s ease',
                boxShadow: '0 8px 22px rgba(1, 97, 57, 0.38)',
              }}
              onMouseEnter={e => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 12px 25px rgba(1, 97, 57, 0.45)';
                }
              }}
              onMouseLeave={e => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(0px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(1, 97, 57, 0.35)';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#FFFFFF',
                    animation: 'orbitSpin 0.8s linear infinite'
                  }} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
