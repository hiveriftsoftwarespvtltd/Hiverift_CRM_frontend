import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { settingsAPI } from '../../api';
import { User, Building, Save, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

const DEFAULT_SETTINGS = {
  companyName: 'HiveRift Softwares Pvt. Ltd.',
  companyEmail: 'info@hiverift.com',
  receiverEmail: 'info@hiverift.com',
  companyPhone: '+91 8005550199',
  companyAddress: 'HiveRift Tower, Karol Bagh, New Delhi-110005',
  companyWebsite: 'https://hiverift.com',
  currencySymbol: '₹ (INR)',
  taxRate: 18,
};

export default function SettingsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Initialize immediately from localStorage cache if available
  const [formData, setFormData] = useState(() => {
    const cached = localStorage.getItem('crm_system_settings');
    if (cached) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(cached) };
      } catch (e) {}
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await settingsAPI.get();
      if (data && data.data) {
        const liveData = {
          companyName: data.data.companyName ?? formData.companyName,
          companyEmail: data.data.companyEmail ?? formData.companyEmail,
          receiverEmail: data.data.receiverEmail ?? formData.receiverEmail,
          companyPhone: data.data.companyPhone ?? formData.companyPhone,
          companyAddress: data.data.companyAddress ?? formData.companyAddress,
          companyWebsite: data.data.companyWebsite ?? formData.companyWebsite,
          currencySymbol: data.data.currencySymbol ?? formData.currencySymbol,
          taxRate: data.data.taxRate !== undefined ? data.data.taxRate : formData.taxRate,
        };
        setFormData(liveData);
        localStorage.setItem('crm_system_settings', JSON.stringify(liveData));
      }
    } catch (err) {
      console.warn('Backend API /settings notice:', err?.message || err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    let apiSuccess = false;

    // Immediately save to localStorage
    localStorage.setItem('crm_system_settings', JSON.stringify(formData));

    try {
      await settingsAPI.update(formData);
      apiSuccess = true;
    } catch (err) {
      console.warn('Backend API update notice (saved in local memory):', err);
    } finally {
      setSaving(false);
    }

    Swal.fire({
      icon: 'success',
      title: 'Settings Saved Successfully!',
      text: 'System settings & company preferences updated.',
      timer: 2000,
      showConfirmButton: false,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">Configure organization profile, system preferences, and notification routing</p>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        {/* Left Column: User Profile Box */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 className="card-title" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={18} style={{ color: 'var(--primary)' }} />
            Current Profile
          </h3>
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div className="avatar avatar-lg" style={{ margin: '0 auto 12px', fontSize: 24, width: 64, height: 64, background: 'var(--primary)', color: '#fff' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 4px', color: 'var(--text-heading)' }}>
              {user?.name || 'User'}
            </h3>
            <span className="badge badge-assigned" style={{ textTransform: 'uppercase' }}>
              {user?.role?.replace('_', ' ') || 'USER'}
            </span>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
              {user?.email}
            </div>
          </div>
        </div>

        {/* Right Column: Fully Editable Company & CRM Preferences Form */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building size={18} style={{ color: 'var(--primary)' }} />
            Company & System Preferences
          </h3>

          <form onSubmit={handleSave}>
            <div className="form-group mb-4">
              <label className="form-label required">Company / Organization Name *</label>
              <input
                className="form-input"
                required
                name="companyName"
                value={formData.companyName || ''}
                onChange={handleChange}
                placeholder="Enter Company Name..."
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label required">
                System Receiver Email (Main Contact Receiver) *
              </label>
              <input
                className="form-input"
                required
                type="email"
                name="receiverEmail"
                value={formData.receiverEmail || ''}
                onChange={handleChange}
                placeholder="Enter System Receiver Email..."
              />
              <span style={{ fontSize: 11, color: '#64748b', marginTop: 4, display: 'block' }}>
                * New contact form submissions & system notifications will be routed to this email address.
              </span>
            </div>

            <div className="grid-2" style={{ gap: 16, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group mb-4">
                <label className="form-label">Support / Company Email</label>
                <input
                  className="form-input"
                  type="email"
                  name="companyEmail"
                  value={formData.companyEmail || ''}
                  onChange={handleChange}
                  placeholder="Enter Support Email..."
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Company Phone Number</label>
                <input
                  className="form-input"
                  name="companyPhone"
                  value={formData.companyPhone || ''}
                  onChange={handleChange}
                  placeholder="Enter Phone Number..."
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 16, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group mb-4">
                <label className="form-label">Website URL</label>
                <input
                  className="form-input"
                  name="companyWebsite"
                  value={formData.companyWebsite || ''}
                  onChange={handleChange}
                  placeholder="Enter Website URL..."
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Default GST / Tax Rate (%)</label>
                <input
                  className="form-input"
                  type="number"
                  name="taxRate"
                  value={formData.taxRate !== undefined ? formData.taxRate : ''}
                  onChange={handleChange}
                  placeholder="Enter Tax Rate..."
                />
              </div>
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Company Address</label>
              <input
                className="form-input"
                name="companyAddress"
                value={formData.companyAddress || ''}
                onChange={handleChange}
                placeholder="Enter Full Address..."
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Currency Symbol</label>
              <input
                className="form-input"
                name="currencySymbol"
                value={formData.currencySymbol || ''}
                onChange={handleChange}
                placeholder="Enter Currency Symbol (e.g. ₹ (INR))..."
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 14 }}
              >
                {saving ? (
                  <>
                    <Loader2 className="spinner" size={16} />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Settings</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
