import React from 'react';

export default function FeatureItem({ icon, title, description }) {
  return (
    <div className="feature-item">
      <div className="feature-item__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="feature-item__text">
        <div className="feature-item__title">{title}</div>
        <div className="feature-item__desc">{description}</div>
      </div>
    </div>
  );
}
