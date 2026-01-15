import { useState, useMemo } from 'react';
import LogoScroll from './components/LogoScroll';

// Frame set configurations
const frameSets = {
  frames: { count: 192, folder: 'frames', label: 'Animation 1 (Cityscape)' },
  frames2: { count: 168, folder: 'frames2', label: 'Animation 2 (Inside Out)' },
};

type FrameSetKey = keyof typeof frameSets;

function App() {
  const [activeSet, setActiveSet] = useState<FrameSetKey>('frames');

  // Generate image paths based on active frame set
  const images = useMemo(() => {
    const config = frameSets[activeSet];
    return Array.from({ length: config.count }, (_, i) =>
      `/${config.folder}/frame_${String(i + 1).padStart(4, '0')}.png`
    );
  }, [activeSet]);

  return (
    <div>
      {/* Fixed Frame Switcher */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(10px)',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}
      >
        <span style={{ color: '#888', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Select Animation
        </span>
        {(Object.keys(frameSets) as FrameSetKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setActiveSet(key)}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              background: activeSet === key
                ? 'linear-gradient(135deg, #667eea, #764ba2)'
                : 'rgba(255,255,255,0.1)',
              color: activeSet === key ? '#fff' : '#aaa',
              transform: activeSet === key ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            {frameSets[key].label}
          </button>
        ))}
      </div>

      {/* Hero Section before scroll animation */}
      <section
        style={{
          width: '100%',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          color: '#fff',
          textAlign: 'center',
          padding: '2rem',
          boxSizing: 'border-box',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            fontWeight: 800,
            marginBottom: '1rem',
            background: 'linear-gradient(90deg, #667eea, #764ba2, #f093fb)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Logo Scroll Animation
        </h1>
        <p
          style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            maxWidth: '600px',
            opacity: 0.85,
            marginBottom: '2rem',
            lineHeight: 1.6,
          }}
        >
          Experience a seamless scroll-driven animation. As you scroll down,
          watch the logo transform from a simple shape into a complete vision.
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            animation: 'bounce 2s infinite',
          }}
        >
          <span style={{ fontSize: '1.25rem' }}>Scroll Down</span>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ animation: 'bounce 1.5s infinite' }}
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Logo Scroll Animation Component */}
      <LogoScroll
        key={activeSet} // Force remount when switching
        images={images}
        scrollMultiplier={5}
        backgroundColor="#f5f5f5"
        onLoadComplete={() => console.log(`${activeSet} frames loaded successfully!`)}
      />

      {/* End Section after scroll animation */}
      <section
        style={{
          width: '100%',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          color: '#fff',
          textAlign: 'center',
          padding: '2rem',
          boxSizing: 'border-box',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 700,
            marginBottom: '1.5rem',
            background: 'linear-gradient(90deg, #f093fb, #f5576c)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          The Journey Complete
        </h2>
        <p
          style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            maxWidth: '700px',
            opacity: 0.85,
            lineHeight: 1.7,
          }}
        >
          From a simple isometric L-shape to a complex cityscape with roots —
          representing the evolution from minimal beginnings to a complete,
          interconnected ecosystem.
        </p>
        <div
          style={{
            marginTop: '3rem',
            padding: '1rem 2rem',
            border: '2px solid rgba(255,255,255,0.3)',
            borderRadius: '50px',
            fontSize: '0.9rem',
            opacity: 0.7,
          }}
        >
          Demo built with React + Framer Motion + Canvas
        </div>
      </section>

      {/* Global styles */}
      <style>{`
        *, *::before, *::after {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        html, body, #root {
          width: 100%;
          min-height: 100%;
          margin: 0;
          padding: 0;
          scroll-behavior: smooth;
        }
        
        body {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          background: #1a1a2e;
        }
        
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(8px);
          }
          60% {
            transform: translateY(4px);
          }
        }
      `}</style>
    </div>
  );
}

export default App;
