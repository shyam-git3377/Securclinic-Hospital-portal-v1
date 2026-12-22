import React from 'react';

export default function Logo() {
  return (
    <div className="logo">
      <img
        src="/securclinic-logo.png"
        alt="SecurClinic"
        className="logo__image"
      />
      <div className="logo__subtitle">Hospital Portal</div>
    </div>
  );
}
