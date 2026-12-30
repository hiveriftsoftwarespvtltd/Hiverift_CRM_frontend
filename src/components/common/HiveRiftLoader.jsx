/**
 * Branded HiveRift orbital loader with Cobalt Electric Blue & Obsidian Navy rings.
 */
export default function HiveRiftLoader({
  title = 'Loading Workspace',
  subtitle = 'Preparing live CRM data...',
  fullScreen = false,
  minHeight = '64vh',
}) {
  return (
    <>
      <style>{`
        @keyframes hrLoaderOrbit {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes hrLoaderOrbitReverse {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes hrLoaderPulseCore {
          0%, 100% { transform: scale(0.96); box-shadow: 0 10px 26px rgba(7, 9, 15, 0.25), 0 0 0 0 rgba(52, 82, 255, 0.35); }
          50% { transform: scale(1.03); box-shadow: 0 14px 32px rgba(52, 82, 255, 0.32), 0 0 0 10px rgba(52, 82, 255, 0); }
        }
        @keyframes hrLoaderShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }
      `}</style>

      <div
        role="status"
        aria-live="polite"
        aria-label={title}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: fullScreen ? '100vh' : minHeight,
          width: '100%',
          padding: '28px 16px',
          background: fullScreen
            ? 'radial-gradient(circle at 50% 38%, #EEF2FF 0%, #F8FAFC 52%, #F1F5F9 100%)'
            : 'transparent',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            padding: '28px 34px',
            borderRadius: 22,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 45px -12px rgba(7, 9, 15, 0.12), 0 0 0 1px rgba(52, 82, 255, 0.06)',
            maxWidth: 320,
            width: '100%',
            textAlign: 'center',
          }}
        >
          {/* Concentric Orbital Rings + Center HiveRift Emblem */}
          <div
            style={{
              position: 'relative',
              width: 82,
              height: 82,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Ambient Cobalt Aura */}
            <div
              style={{
                position: 'absolute',
                inset: 4,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(52, 82, 255, 0.22) 0%, transparent 72%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Outer Cobalt Ring */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: '3px solid rgba(52, 82, 255, 0.14)',
                borderTopColor: '#3452FF',
                borderRightColor: '#6382FF',
                animation: 'hrLoaderOrbit 0.95s cubic-bezier(0.5, 0.15, 0.45, 0.85) infinite',
              }}
            />

            {/* Inner Counter-Rotating Obsidian Accent Ring */}
            <div
              style={{
                position: 'absolute',
                inset: 9,
                borderRadius: '50%',
                border: '2.5px solid rgba(15, 23, 42, 0.08)',
                borderBottomColor: '#0F172A',
                borderLeftColor: '#1D35C7',
                animation: 'hrLoaderOrbitReverse 1.35s linear infinite',
              }}
            />

            {/* Center Brand Monogram Core */}
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 13,
                background: 'linear-gradient(145deg, #07090F 0%, #0B1020 100%)',
                border: '1.5px solid rgba(99, 130, 255, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 7,
                animation: 'hrLoaderPulseCore 2s ease-in-out infinite',
                zIndex: 1,
              }}
            >
              <img
                src="/logo-icon.png"
                alt="HiveRift"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </div>
          </div>

          {/* Label & Progress Shimmer Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: '100%' }}>
            <div
              style={{
                fontSize: 14.5,
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.015em',
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: '#64748B',
                  lineHeight: 1.4,
                }}
              >
                {subtitle}
              </div>
            )}

            {/* Shimmer Track */}
            <div
              style={{
                marginTop: 6,
                width: 150,
                height: 4,
                borderRadius: 999,
                background: '#EEF2FF',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: '45%',
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #6382FF 0%, #3452FF 55%, #1D35C7 100%)',
                  animation: 'hrLoaderShimmer 1.25s ease-in-out infinite',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
