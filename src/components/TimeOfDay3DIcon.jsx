import React from 'react';

/**
 * 3D Time-of-Day Icons (Morning Sunrise, Afternoon Full Sun, Evening Sunset, Night Moon)
 * Crafted with multi-layered 3D gradients, specular highlights, spherical lighting, and depth.
 */

// 1. Sunrise / Sun as birth (Morning)
export const Sunrise3DIcon = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, filter: 'drop-shadow(0 2px 5px rgba(245, 158, 11, 0.4))' }}
  >
    <defs>
      {/* Morning Sun Radial 3D Glow */}
      <radialGradient id="sunriseSunGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="35%" stopColor="#FDE047" />
        <stop offset="70%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#EA580C" />
      </radialGradient>
      {/* Horizon line glow */}
      <linearGradient id="horizonGlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F97316" stopOpacity="0.2" />
        <stop offset="25%" stopColor="#F59E0B" stopOpacity="0.9" />
        <stop offset="50%" stopColor="#FBBF24" stopOpacity="1" />
        <stop offset="75%" stopColor="#F59E0B" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#F97316" stopOpacity="0.2" />
      </linearGradient>
      {/* Dawn Rays Gradient */}
      <linearGradient id="dawnRayGrad" x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.2" />
      </linearGradient>
      {/* 3D Specular curve highlight */}
      <linearGradient id="sunriseHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      {/* Water / Ground Mist */}
      <linearGradient id="morningMist" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>

    {/* Morning Sun Rays bursting upwards */}
    <path d="M16 3L16 6.5" stroke="url(#dawnRayGrad)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M7 7.5L9.5 9.8" stroke="url(#dawnRayGrad)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M25 7.5L22.5 9.8" stroke="url(#dawnRayGrad)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M3.5 15.5L6.8 16" stroke="url(#dawnRayGrad)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M28.5 15.5L25.2 16" stroke="url(#dawnRayGrad)" strokeWidth="2.2" strokeLinecap="round" />

    {/* Rising Sun Disc emerging from horizon (Sun as birth) */}
    <path
      d="M7.5 21C7.5 15.201 11.305 10.5 16 10.5C20.695 10.5 24.5 15.201 24.5 21Z"
      fill="url(#sunriseSunGrad)"
    />

    {/* 3D Inner specular highlight arc on rising sun */}
    <path
      d="M10 19.5C10.5 15 13 12.2 16 12.2C19 12.2 21.5 15 22 19.5"
      stroke="url(#sunriseHighlight)"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
    />

    {/* Dynamic Horizon Bar (Morning line) */}
    <rect x="2" y="21" width="28" height="2.5" rx="1.25" fill="url(#horizonGlow)" />

    {/* Soft morning water / dawn horizon reflection lines */}
    <rect x="6" y="25" width="20" height="1.8" rx="0.9" fill="url(#morningMist)" opacity="0.8" />
    <rect x="10" y="28" width="12" height="1.5" rx="0.75" fill="url(#morningMist)" opacity="0.5" />
  </svg>
);

// 2. Full Sun (Afternoon)
export const FullSun3DIcon = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, filter: 'drop-shadow(0 2px 6px rgba(245, 158, 11, 0.45))' }}
  >
    <defs>
      {/* 3D Sphere Radial Gradient with specular light at top-left */}
      <radialGradient id="fullSunSphere" cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="20%" stopColor="#FEF08A" />
        <stop offset="55%" stopColor="#FBBF24" />
        <stop offset="85%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </radialGradient>
      {/* 3D Ray Gradient */}
      <linearGradient id="fullSunRayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
      {/* Ray Depth Glow */}
      <radialGradient id="sunAuraGlow" cx="50%" cy="50%" r="50%">
        <stop offset="60%" stopColor="#FBBF24" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Ambient Sun Corona/Aura */}
    <circle cx="16" cy="16" r="14.5" fill="url(#sunAuraGlow)" />

    {/* Sculpted 3D Dimensional Sun Rays (Tapered) */}
    {/* Cardinal */}
    <path d="M16 1.8L18 6.5H14L16 1.8Z" fill="url(#fullSunRayGrad)" />
    <path d="M16 30.2L14 25.5H18L16 30.2Z" fill="url(#fullSunRayGrad)" />
    <path d="M1.8 16L6.5 14V18L1.8 16Z" fill="url(#fullSunRayGrad)" />
    <path d="M30.2 16L25.5 18V14L30.2 16Z" fill="url(#fullSunRayGrad)" />

    {/* Diagonals */}
    <path d="M5.8 5.8L9.8 7.2L7.2 9.8L5.8 5.8Z" fill="url(#fullSunRayGrad)" />
    <path d="M26.2 5.8L24.8 9.8L22.2 7.2L26.2 5.8Z" fill="url(#fullSunRayGrad)" />
    <path d="M5.8 26.2L7.2 22.2L9.8 24.8L5.8 26.2Z" fill="url(#fullSunRayGrad)" />
    <path d="M26.2 26.2L22.2 24.8L24.8 22.2L26.2 26.2Z" fill="url(#fullSunRayGrad)" />

    {/* Main 3D Volumetric Sun Sphere */}
    <circle cx="16" cy="16" r="9" fill="url(#fullSunSphere)" stroke="#F59E0B" strokeWidth="0.5" />

    {/* 3D Specular Highlight Dot */}
    <ellipse cx="13.5" cy="13.2" rx="3.2" ry="2.2" transform="rotate(-30 13.5 13.2)" fill="#FFFFFF" opacity="0.65" />
    <circle cx="12.5" cy="12.2" r="1.2" fill="#FFFFFF" opacity="0.9" />
  </svg>
);

// 3. Sunset / Sun close to sunset (Evening)
export const Sunset3DIcon = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, filter: 'drop-shadow(0 2px 5px rgba(225, 29, 72, 0.35))' }}
  >
    <defs>
      {/* Rich Sunset Sun Gradient (Deep amber to crimson rose) */}
      <radialGradient id="sunsetSunGrad" cx="40%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF176" />
        <stop offset="30%" stopColor="#FF9800" />
        <stop offset="70%" stopColor="#F43F5E" />
        <stop offset="100%" stopColor="#BE123C" />
      </radialGradient>
      {/* Evening Sky Horizon Line */}
      <linearGradient id="sunsetHorizon" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.2" />
        <stop offset="25%" stopColor="#EC4899" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#F97316" stopOpacity="1" />
        <stop offset="75%" stopColor="#EC4899" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.2" />
      </linearGradient>
      {/* Dusk Horizon Water Waves */}
      <linearGradient id="duskWater" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="50%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
      {/* Evening Ray Gradient */}
      <linearGradient id="sunsetRayGrad" x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.2" />
      </linearGradient>
      {/* Sun edge glow */}
      <linearGradient id="sunsetEdge" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FED7AA" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Setting sun rays dipping down */}
    <path d="M16 4.5L16 7.5" stroke="url(#sunsetRayGrad)" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 8.5L10.2 10.5" stroke="url(#sunsetRayGrad)" strokeWidth="2" strokeLinecap="round" />
    <path d="M24 8.5L21.8 10.5" stroke="url(#sunsetRayGrad)" strokeWidth="2" strokeLinecap="round" />
    <path d="M4 16L7 16.5" stroke="url(#sunsetRayGrad)" strokeWidth="2" strokeLinecap="round" />
    <path d="M28 16L25 16.5" stroke="url(#sunsetRayGrad)" strokeWidth="2" strokeLinecap="round" />

    {/* Sun sinking low - deep in the horizon (sun close to sunset) */}
    <path
      d="M7.5 22C7.5 16.2 11.3 11.5 16 11.5C20.7 11.5 24.5 16.2 24.5 22Z"
      fill="url(#sunsetSunGrad)"
    />

    {/* 3D Horizon Cut / Specular glow */}
    <path
      d="M9.5 20.8C10.2 16.5 12.8 13.5 16 13.5C19.2 13.5 21.8 16.5 22.5 20.8"
      stroke="url(#sunsetEdge)"
      strokeWidth="1.2"
      strokeLinecap="round"
      fill="none"
    />

    {/* Primary Glowing Sunset Horizon Line */}
    <rect x="2" y="21.5" width="28" height="2.5" rx="1.25" fill="url(#sunsetHorizon)" />

    {/* Twilight ripples / dusk reflection */}
    <rect x="7" y="25.5" width="18" height="1.8" rx="0.9" fill="url(#duskWater)" opacity="0.85" />
    <rect x="11" y="28.5" width="10" height="1.5" rx="0.75" fill="url(#duskWater)" opacity="0.5" />
  </svg>
);

// 4. Half Moon / Night Moon with Sparkle (Night)
export const HalfMoon3DIcon = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, filter: 'drop-shadow(0 2px 5px rgba(59, 130, 246, 0.4))' }}
  >
    <defs>
      {/* 3D Moon Surface illuminated gradient */}
      <radialGradient id="moonBrightGrad" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="30%" stopColor="#FEF08A" />
        <stop offset="65%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#F59E0B" />
      </radialGradient>
      {/* 3D Moon Dark Spherical Side */}
      <radialGradient id="moonDarkSphere" cx="65%" cy="65%" r="70%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="50%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </radialGradient>
      {/* Celestial Star Gradient */}
      <linearGradient id="starGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
      {/* Night Aura */}
      <radialGradient id="nightAura" cx="45%" cy="50%" r="55%">
        <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Ambient Celestial Glow */}
    <circle cx="15" cy="16" r="14" fill="url(#nightAura)" />

    {/* 3D Crescent/Half Moon Body */}
    <path
      d="M22.5 16C22.5 22.351 17.351 27.5 11 27.5C9.87 27.5 8.78 27.337 7.75 27.034C13.2 25.43 17.2 20.45 17.2 14.5C17.2 9.42 14.15 5.06 9.8 3.2C10.51 3.07 11.25 3 12 3C17.799 3 22.5 8.82 22.5 16Z"
      fill="url(#moonBrightGrad)"
      stroke="#F59E0B"
      strokeWidth="0.5"
    />

    {/* Specular curved rim shine on the crescent spine */}
    <path
      d="M11 5C16 6.5 20.5 10.5 20.5 16C20.5 21.5 16 25.5 11 27"
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.85"
      fill="none"
    />

    {/* 3D Moon Surface Craters */}
    <circle cx="16.5" cy="12.5" r="1.3" fill="#D97706" opacity="0.45" />
    <circle cx="17.2" cy="18.5" r="1.6" fill="#D97706" opacity="0.45" />
    <circle cx="14" cy="22.5" r="1" fill="#D97706" opacity="0.35" />

    {/* Twinkling 3D Celestial Star next to the Moon */}
    <g transform="translate(24, 7) scale(0.75)">
      <path
        d="M0 -5 C0.5 -1.5 1.5 -0.5 5 0 C1.5 0.5 0.5 1.5 0 5 C-0.5 1.5 -1.5 0.5 -5 0 C-1.5 -0.5 -0.5 -1.5 0 -5 Z"
        fill="url(#starGlow)"
        filter="drop-shadow(0 0 3px #FBBF24)"
      />
      <circle cx="0" cy="0" r="1.2" fill="#FFFFFF" />
    </g>

    {/* Micro Star in background */}
    <circle cx="26" cy="21" r="0.9" fill="#93C5FD" opacity="0.8" />
  </svg>
);

/**
 * Universal 3D Time-of-Day Icon Router
 * Matches 'morning', 'afternoon', 'evening', 'night'
 */
export default function TimeOfDay3DIcon({ period = 'afternoon', size = 22, className = '' }) {
  switch (period) {
    case 'morning':
      return <Sunrise3DIcon size={size} className={className} />;
    case 'afternoon':
      return <FullSun3DIcon size={size} className={className} />;
    case 'evening':
      return <Sunset3DIcon size={size} className={className} />;
    case 'night':
      return <HalfMoon3DIcon size={size} className={className} />;
    default:
      return <FullSun3DIcon size={size} className={className} />;
  }
}
