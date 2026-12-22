import React from 'react';

/**
 * MedicalBannerArt
 * Plain dark blue background with subtle light stars — no building, no animations.
 * Strictly bounded to the right side of drawer headers.
 */
export default function MedicalBannerArt({ department = 'Cardiology', type = 'department' }) {
  // Soft star positions spread across the entire banner area
  const stars = [
    { top: '10%',  left: '8%',  size: 1.5, opacity: 0.45 },
    { top: '18%',  left: '28%', size: 1.0, opacity: 0.30 },
    { top: '8%',   left: '52%', size: 1.8, opacity: 0.50 },
    { top: '25%',  left: '70%', size: 1.2, opacity: 0.35 },
    { top: '40%',  left: '15%', size: 1.0, opacity: 0.28 },
    { top: '35%',  left: '42%', size: 2.0, opacity: 0.55 },
    { top: '55%',  left: '62%', size: 1.4, opacity: 0.40 },
    { top: '65%',  left: '30%', size: 1.6, opacity: 0.38 },
    { top: '72%',  left: '80%', size: 1.1, opacity: 0.30 },
    { top: '80%',  left: '10%', size: 1.8, opacity: 0.45 },
    { top: '88%',  left: '48%', size: 1.0, opacity: 0.28 },
    { top: '92%',  left: '72%', size: 1.5, opacity: 0.38 },
    { top: '15%',  left: '88%', size: 1.2, opacity: 0.32 },
    { top: '50%',  left: '88%', size: 1.6, opacity: 0.42 },
    { top: '78%',  left: '58%', size: 1.0, opacity: 0.25 },
    { top: '45%',  left: '5%',  size: 2.2, opacity: 0.50 },
    { top: '60%',  left: '22%', size: 1.3, opacity: 0.33 },
    { top: '30%',  left: '95%', size: 1.0, opacity: 0.28 },
    { top: '5%',   left: '75%', size: 1.7, opacity: 0.40 },
    { top: '95%',  left: '32%', size: 1.2, opacity: 0.30 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1,
        userSelect: 'none'
      }}
      aria-hidden="true"
    >
      {/* Subtle diagonal shimmer band */}
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          left: '-20%',
          width: '80%',
          height: '180%',
          background:
            'linear-gradient(135deg, transparent 0%, rgba(56,139,253,0.04) 40%, rgba(56,139,253,0.09) 50%, rgba(56,139,253,0.04) 60%, transparent 100%)',
          transform: 'rotate(18deg)'
        }}
      />

      {/* Soft radial glow on right side */}
      <div
        style={{
          position: 'absolute',
          right: '-10%',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '55%',
          height: '130%',
          background:
            'radial-gradient(ellipse at center, rgba(37,99,235,0.12) 0%, transparent 70%)',
          borderRadius: '50%'
        }}
      />

      {/* Stars scattered across full banner */}
      {stars.map((star, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            borderRadius: '50%',
            background: '#BFDBFE',
            opacity: star.opacity,
            boxShadow: `0 0 ${star.size * 2.5}px ${star.size * 1.2}px rgba(147, 197, 253, 0.35)`
          }}
        />
      ))}

      {/* 4-point sparkle accent (top-right area) */}
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        style={{ position: 'absolute', top: '12%', right: '18%', opacity: 0.35 }}
      >
        <path d="M7 0 L7.8 6.2 L14 7 L7.8 7.8 L7 14 L6.2 7.8 L0 7 L6.2 6.2 Z" fill="#93C5FD" />
      </svg>

      {/* 4-point sparkle accent (bottom-left area) */}
      <svg
        width="10"
        height="10"
        viewBox="0 0 14 14"
        style={{ position: 'absolute', bottom: '20%', left: '22%', opacity: 0.28 }}
      >
        <path d="M7 0 L7.8 6.2 L14 7 L7.8 7.8 L7 14 L6.2 7.8 L0 7 L6.2 6.2 Z" fill="#BFDBFE" />
      </svg>

      {/* Small 4-point sparkle mid-right */}
      <svg
        width="8"
        height="8"
        viewBox="0 0 14 14"
        style={{ position: 'absolute', top: '55%', right: '10%', opacity: 0.22 }}
      >
        <path d="M7 0 L7.8 6.2 L14 7 L7.8 7.8 L7 14 L6.2 7.8 L0 7 L6.2 6.2 Z" fill="#93C5FD" />
      </svg>
    </div>
  );
}
