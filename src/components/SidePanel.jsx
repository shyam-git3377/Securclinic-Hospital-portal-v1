import React from 'react';
import { ShieldCheck, Building2, TrendingUp, Headphones, ArrowRight } from 'lucide-react';
import Logo from './Logo';
import FeatureItem from './FeatureItem';

export default function SidePanel() {
  return (
    <aside className="auth-left" aria-label="SecurClinic branding">
      {/* Header */}
      <div className="auth-left__header">
        <Logo />
      </div>

      {/* Content */}
      <div className="auth-left__content">
        <h1 className="auth-left__heading">Hospital Portal</h1>
        <p className="auth-left__description">
          Register your hospital and manage everything in one place.
        </p>

        {/* Features */}
        <div className="features-list">
          <FeatureItem
            icon={<ShieldCheck />}
            title="Secure Access"
            description="End-to-end encrypted and protected"
          />
          <FeatureItem
            icon={<Building2 />}
            title="Hospital Operations"
            description="Manage all operations in one place"
          />
          <FeatureItem
            icon={<TrendingUp />}
            title="Smart Management"
            description="Data-driven insights for better decisions"
          />
        </div>
      </div>

      {/* Hospital Illustration */}
      <div className="auth-left__illustration">
        <img
          src="/hospital-illustration.png"
          alt="Modern hospital building with ambulance"
          loading="lazy"
        />
      </div>

      {/* Support */}
      <div className="auth-left__support">
        <div className="support-icon">
          <Headphones />
        </div>
        <div>
          <div className="support-text__label">Need Help?</div>
          <a className="support-text__link" href="#support">
            Contact Support <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </aside>
  );
}
