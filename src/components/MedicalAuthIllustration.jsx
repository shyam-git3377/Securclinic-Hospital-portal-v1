import React from 'react';

export default function MedicalAuthIllustration({ mode = 'login' }) {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 330, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Dynamic Keyframe Animations for Hospital Building & Clouds */}
      <style>{`
        @keyframes cloudDriftLeft {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(14px); }
        }
        @keyframes cloudDriftCenter {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-12px); }
        }
        @keyframes cloudDriftRight {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(10px); }
        }
        @keyframes hospitalCrossPulse {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(59, 130, 246, 0.6)); opacity: 0.95; }
          50% { filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.9)); opacity: 1; }
        }
        @keyframes windowLightShine {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; fill: #60A5FA; }
        }
        @keyframes sparkleTwinkle {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); filter: drop-shadow(0 0 4px #FBBF24); }
        }
      `}</style>

      <svg width="360" height="320" viewBox="0 0 360 320" fill="none" xmlns="http://www.w3.org/2000/svg">


        {/* ☁️ REALISTIC CLOUDS - 2 clouds */}

        {/* Small cloud — upper left, fully contained within viewBox */}
        <g style={{ animation: 'cloudDriftLeft 9s ease-in-out infinite' }} opacity="0.32">
          {/* bumps */}
          <ellipse cx="90" cy="52" rx="14" ry="7" fill="#FFFFFF" />
          <ellipse cx="106" cy="45" rx="18" ry="9" fill="#FFFFFF" />
          <ellipse cx="122" cy="51" rx="13" ry="7" fill="#FFFFFF" />
          {/* flat base fills bottom gap */}
          <rect x="76" y="51" width="59" height="9" rx="2" fill="#FFFFFF" />
        </g>

        {/* Medium cloud — upper right, fully contained within viewBox */}
        <g style={{ animation: 'cloudDriftCenter 11s ease-in-out infinite 2s' }} opacity="0.28">
          {/* bumps */}
          <ellipse cx="228" cy="53" rx="16" ry="8" fill="#FFFFFF" />
          <ellipse cx="247" cy="45" rx="22" ry="11" fill="#FFFFFF" />
          <ellipse cx="270" cy="48" rx="18" ry="9" fill="#FFFFFF" />
          <ellipse cx="287" cy="53" rx="14" ry="7" fill="#FFFFFF" />
          {/* flat base fills bottom gap */}
          <rect x="212" y="53" width="89" height="10" rx="2" fill="#FFFFFF" />
        </g>

        {/* Ground Platform / Shadow */}
        <ellipse cx="180" cy="275" rx="140" ry="12" fill="rgba(15, 23, 42, 0.25)" />

        {/* Main Central Hospital Building Tower */}
        <rect x="110" y="105" width="140" height="165" rx="8" fill="#1E3A8A" stroke="#1D4ED8" strokeWidth="1.5" />
        <rect x="116" y="110" width="128" height="155" rx="6" fill="#1D4ED8" opacity="0.9" />

        {/* Left Side Wing */}
        <rect x="65" y="145" width="50" height="125" rx="6" fill="#1E3A8A" stroke="#1D4ED8" strokeWidth="1" />
        <rect x="68" y="150" width="44" height="116" rx="4" fill="#1E40AF" opacity="0.8" />

        {/* Right Side Wing */}
        <rect x="245" y="145" width="50" height="125" rx="6" fill="#1E3A8A" stroke="#1D4ED8" strokeWidth="1" />
        <rect x="248" y="150" width="44" height="116" rx="4" fill="#1E40AF" opacity="0.8" />

        {/* Roof Top Medical Emblem Tower */}
        <rect x="155" y="80" width="50" height="28" rx="4" fill="#1E3A8A" />
        <rect x="160" y="84" width="40" height="20" rx="3" fill="#2563EA" />

        {/* Glowing Medical Cross Symbol on Roof */}
        <g style={{ animation: 'hospitalCrossPulse 2.5s ease-in-out infinite' }}>
          <rect x="175" y="87" width="10" height="14" rx="2" fill="#FFFFFF" />
          <rect x="173" y="89" width="14" height="10" rx="2" fill="#FFFFFF" />
          <rect x="177" y="89" width="6" height="10" rx="1" fill="#3B82F6" />
          <rect x="175" y="91" width="10" height="6" rx="1" fill="#3B82F6" />
        </g>

        {/* 4. ILLUMINATED HOSPITAL WINDOWS (GRID LAYOUT) */}

        {/* Central Building Windows */}
        {/* Floor 4 */}
        <rect x="130" y="120" width="18" height="12" rx="2" fill="#93C5FD" style={{ animation: 'windowLightShine 4s ease-in-out infinite 0.2s' }} />
        <rect x="156" y="120" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="182" y="120" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="212" y="120" width="18" height="12" rx="2" fill="#93C5FD" style={{ animation: 'windowLightShine 4s ease-in-out infinite 0.8s' }} />

        {/* Floor 3 */}
        <rect x="130" y="142" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="156" y="142" width="18" height="12" rx="2" fill="#60A5FA" style={{ animation: 'windowLightShine 3.5s ease-in-out infinite' }} />
        <rect x="182" y="142" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="212" y="142" width="18" height="12" rx="2" fill="#93C5FD" />

        {/* Floor 2 */}
        <rect x="130" y="164" width="18" height="12" rx="2" fill="#93C5FD" style={{ animation: 'windowLightShine 4s ease-in-out infinite 0.5s' }} />
        <rect x="156" y="164" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="182" y="164" width="18" height="12" rx="2" fill="#60A5FA" />
        <rect x="212" y="164" width="18" height="12" rx="2" fill="#93C5FD" />

        {/* Floor 1 */}
        <rect x="130" y="186" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="156" y="186" width="18" height="12" rx="2" fill="#93C5FD" style={{ animation: 'windowLightShine 3s ease-in-out infinite 0.3s' }} />
        <rect x="182" y="186" width="18" height="12" rx="2" fill="#93C5FD" />
        <rect x="212" y="186" width="18" height="12" rx="2" fill="#93C5FD" />

        {/* Side Wing Windows */}
        {/* Left Wing */}
        <rect x="78" y="160" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="96" y="160" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="78" y="180" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="96" y="180" width="12" height="10" rx="1.5" fill="#60A5FA" />
        <rect x="78" y="200" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="96" y="200" width="12" height="10" rx="1.5" fill="#93C5FD" />

        {/* Right Wing */}
        <rect x="254" y="160" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="272" y="160" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="254" y="180" width="12" height="10" rx="1.5" fill="#60A5FA" />
        <rect x="272" y="180" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="254" y="200" width="12" height="10" rx="1.5" fill="#93C5FD" />
        <rect x="272" y="200" width="12" height="10" rx="1.5" fill="#93C5FD" />

        {/* 5. MAIN HOSPITAL GLASS ENTRANCE CANOPY & DOORS */}
        <rect x="145" y="218" width="70" height="52" rx="4" fill="#1D4ED8" stroke="#3B82F6" strokeWidth="1.5" />
        <rect x="150" y="222" width="60" height="44" rx="3" fill="#60A5FA" opacity="0.9" />

        {/* Glass Sliding Doors */}
        <rect x="158" y="228" width="20" height="38" rx="2" fill="#FFFFFF" opacity="0.95" />
        <rect x="182" y="228" width="20" height="38" rx="2" fill="#FFFFFF" opacity="0.95" />
        <rect x="176" y="228" width="8" height="38" fill="#3B82F6" opacity="0.4" />

        {/* Entrance Sign Text / Canopy */}
        <rect x="140" y="214" width="80" height="8" rx="2" fill="#2563EA" stroke="#60A5FA" strokeWidth="1" />
        <rect x="162" y="216" width="36" height="4" rx="1" fill="#FFFFFF" />

        {/* Decorative Green Trees on Left & Right */}
        <circle cx="52" cy="250" r="12" fill="#10B981" />
        <circle cx="48" cy="245" r="10" fill="#34D399" />
        <rect x="50" y="258" width="4" height="12" fill="#059669" />

        <circle cx="308" cy="250" r="12" fill="#10B981" />
        <circle cx="312" cy="245" r="10" fill="#34D399" />
        <rect x="306" y="258" width="4" height="12" fill="#059669" />
      </svg>
    </div>
  );
}
