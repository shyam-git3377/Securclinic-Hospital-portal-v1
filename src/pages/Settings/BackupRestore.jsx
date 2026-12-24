import React, { useState, useContext } from 'react';
import { ChevronLeft, HardDrive, Upload, Download, Clock, RefreshCw, AlertCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePortal } from '../../context/PortalContext';
import StatusBadge from '../../components/ui/StatusBadge';
import FileUpload from '../../components/ui/FileUpload';
import { ToastContext } from '../../components/layout/AppShell';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function BackupRestore() {
  const navigate = useNavigate();
  const toast = useContext(ToastContext);
  const { backupHistory, addBackup } = usePortal();
  const [backing, setBacking] = useState(false);
  const [backupFreq, setBackupFreq] = useState('Daily');
  const [backupTime, setBackupTime] = useState('02:00');
  const [keepFor, setKeepFor] = useState('30 days');

  const handleCreateBackup = async () => {
    setBacking(true);
    toast.info('Creating Backup', 'Creating SQLite database backup on the server...');
    try {
      const created = await addBackup('Manual');
      toast.success('Backup Complete', `Backup ${created.name} created (${created.size}).`);
    } catch (err) {
      toast.error('Backup Failed', err.message || 'Could not create backup.');
    } finally {
      setBacking(false);
    }
  };

  const handleRestore = () => {
    toast.info('Restore', 'Restore process initiated. Please wait...');
  };

  const backupStats = [
    { label: 'Last Backup', value: '20 May 2025, 2:00 AM', icon: Clock, color: 'blue' },
    { label: 'Next Scheduled', value: '21 May 2025, 2:00 AM', icon: RefreshCw, color: 'green' },
    { label: 'Backup Size', value: '2.4 GB', icon: HardDrive, color: 'purple' },
    { label: 'Status', value: 'Healthy', icon: AlertCircle, color: 'green' },
  ];

  return (
    <div className="page-content">
      <div className="breadcrumb" style={{ marginBottom: 16 }}>
        <button onClick={() => navigate('/settings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6574A6', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <ChevronLeft size={14} /> Settings
        </button>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">Backup & Restore</span>
      </div>

      <div className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Backup & Restore</h1>
          <p className="page-header__subtitle">Manage system backups and data restoration</p>
        </div>
      </div>

      {/* Backup Stats */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {backupStats.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className={`stat-card__icon-wrap stat-card__icon-wrap--${s.color}`}>
              <s.icon size={20} strokeWidth={2} />
            </div>
            <div className="stat-card__info">
              <div className="stat-card__label">{s.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0B1460', marginTop: 2 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Create Backup */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#EEF3FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1554EF' }}>
                <HardDrive size={16} />
              </div>
              <div className="card-header__title">Create Backup</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Backup Type', sub: 'Full system backup' },
                { label: 'Estimated Size', sub: '~2.4 GB' },
                { label: 'Backup Location', sub: 'Secure Cloud Storage' },
                { label: 'Encryption', sub: 'AES-256 Encrypted' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F4F6FB' }}>
                  <span style={{ fontSize: 13, color: '#6574A6' }}>{r.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0B1460' }}>{r.sub}</span>
                </div>
              ))}
            </div>

            {backing && (
              <div style={{ marginBottom: 16, padding: 12, background: '#F0F5FF', borderRadius: 10, border: '1px solid #C7D7FF' }}>
                <div style={{ fontSize: 12.5, color: '#1554EF', fontWeight: 600, marginBottom: 8 }}>Creating backup...</div>
                <div style={{ height: 6, background: '#E8EDF5', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#1554EF', borderRadius: 3, width: '60%', animation: 'progressPulse 1.5s ease-in-out infinite' }} />
                </div>
                <style>{`@keyframes progressPulse { 0%{width:20%} 50%{width:80%} 100%{width:20%} }`}</style>
              </div>
            )}

            <button className="btn btn--primary" style={{ width: '100%' }} onClick={handleCreateBackup} disabled={backing}>
              <Plus size={15} />
              {backing ? 'Creating Backup...' : 'Create New Backup'}
            </button>
          </div>
        </div>

        {/* Restore Data */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, background: '#F5F3FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', border: '1px solid #DDD6FE' }}>
                <Upload size={16} />
              </div>
              <div className="card-header__title">Restore Data</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: 16, padding: '10px 14px', background: '#FFF7ED', border: '1px solid #FDE68A', borderRadius: 8, fontSize: 12.5, color: '#92400E', display: 'flex', alignItems: 'center', gap: 7 }}>
              <AlertCircle size={15} color="#D97706" style={{ flexShrink: 0 }} />
              <span>Restoring will overwrite current data. Make sure you have a recent backup before proceeding.</span>
            </div>
            <FileUpload accept=".zip" />
            <button className="btn btn--secondary" style={{ width: '100%', marginTop: 12 }} onClick={handleRestore}>
              <Upload size={15} />
              Restore from Backup
            </button>
          </div>
        </div>
      </div>

      {/* Backup History */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-header__title">Backup History</div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Backup Name</th>
                <th>Date & Time</th>
                <th>Size</th>
                <th>Type</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {backupHistory.map(b => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, background: '#EEF3FF', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1554EF', flexShrink: 0 }}>
                        <HardDrive size={14} />
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 13.5, color: '#0B1460' }}>{b.name}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: '#6574A6' }}>{b.date}</td>
                  <td style={{ fontSize: 13, fontWeight: 600, color: '#0B1460' }}>{b.size}</td>
                  <td>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 10px', borderRadius: 20, background: b.type === 'Full' ? '#EEF3FF' : '#F4F7FF', color: b.type === 'Full' ? '#1554EF' : '#6574A6', border: `1px solid ${b.type === 'Full' ? '#C7D7FF' : '#E8EDF5'}` }}>
                      {b.type}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={b.status === 'Success' ? 'active' : 'cancelled'} label={b.status} />
                  </td>
                  <td>
                    <button className="btn btn--ghost btn--sm" onClick={() => toast.info('Download', `Downloading ${b.name}`)}>
                      <Download size={13} /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backup Settings */}
      <div className="card">
        <div className="card-header">
          <div className="card-header__title">Backup Settings</div>
        </div>
        <div className="card-body">
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Backup Frequency</label>
              <SelectDropdown
                value={backupFreq}
                onChange={e => setBackupFreq(e.target.value)}
                options={['Daily', 'Weekly', 'Monthly'].map(f => ({ value: f, label: f }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Backup Time</label>
              <input type="time" className="form-input" value={backupTime} onChange={e => setBackupTime(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Keep Backups For</label>
              <SelectDropdown
                value={keepFor}
                onChange={e => setKeepFor(e.target.value)}
                options={['7 days', '30 days', '60 days', '90 days', '1 year'].map(f => ({ value: f, label: f }))}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn--primary" onClick={() => toast.success('Settings Saved', 'Backup settings updated.')}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
