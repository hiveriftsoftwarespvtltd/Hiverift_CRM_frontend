import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, settingsAPI } from '../../api';
import { User, Building, Save, Loader2, Camera, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';

const DEFAULT_SETTINGS = {
  companyName: 'HiveRift Softwares Pvt. Ltd.',
  companyEmail: 'info@hiverift.com',
  receiverEmail: 'info@hiverift.com',
  companyPhone: '+91 8005550199',
  companyAddress: '4th Floor, Block A, CRPF Road, Sector 8, Dwarka, New Delhi 110077',
  companyWebsite: 'https://hiverift.com',
  currencySymbol: '₹ (INR)',
  taxRate: 18,
};

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const fileInputRef = useRef(null);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    designation: user?.designation || '',
    avatar: user?.avatar || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        designation: user.designation || '',
        avatar: user.avatar || '',
      });
    }
  }, [user]);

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

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      Swal.fire({ icon: 'warning', title: 'Invalid File', text: 'Please select an image from your gallery.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire({ icon: 'warning', title: 'Image Too Large', text: 'Please select an image smaller than 10 MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.84);
          setProfileForm((prev) => ({ ...prev, avatar: compressed }));
        } else {
          setProfileForm((prev) => ({ ...prev, avatar: String(reader.result || '') }));
        }
      };
      img.onerror = () => {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Unable to load the selected image.' });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      Swal.fire({ icon: 'warning', title: 'Required Fields', text: 'Name and Email are required.' });
      return;
    }
    try {
      setSavingProfile(true);
      const { data } = await authAPI.updateMe({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        designation: profileForm.designation.trim(),
        avatar: profileForm.avatar || '',
      });
      if (data?.data) {
        setUser(data.data);
      }
      Swal.fire({
        icon: 'success',
        title: 'Profile Updated!',
        text: 'Name, email & profile photo saved.',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Profile Update Failed',
        text: err.response?.data?.message || 'Unable to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              System Settings
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#EEF2FF',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              PROFILE &amp; ORG PREFERENCES
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Configure your personal profile, organization details, system preferences, and notification routing
          </p>
        </div>
      </div>

      <div className="crm-grid-split-1-2" style={{ gap: 22 }}>
        {/* Left Column: Editable Current Profile Card */}
        <div
          className="card"
          style={{
            height: 'fit-content',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            borderTop: '3px solid #3452FF',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <h3 className="card-title" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={18} style={{ color: 'var(--primary)' }} />
            Current Profile
          </h3>
          <form onSubmit={handleSaveProfile}>
            <div style={{ textAlign: 'center', padding: '10px 0 16px' }}>
              <div style={{ position: 'relative', width: 84, height: 84, margin: '0 auto 10px' }}>
                <div
                  className="avatar avatar-lg"
                  onClick={() => fileInputRef.current?.click()}
                  title="Choose profile picture from gallery"
                  style={{
                    width: 84,
                    height: 84,
                    fontSize: 28,
                    background: 'var(--primary)',
                    color: '#fff',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    border: '3px solid #E2E8F0',
                  }}
                >
                  {profileForm.avatar ? (
                    <img
                      src={profileForm.avatar}
                      alt={profileForm.name || 'Profile'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    profileForm.name?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload from Gallery"
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: '#3452FF',
                    color: '#FFFFFF',
                    border: '2px solid #FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.2)',
                  }}
                >
                  <Camera size={13} />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                style={{ display: 'none' }}
              />

              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={13} /> Choose Photo
                </button>
                {profileForm.avatar && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setProfileForm((prev) => ({ ...prev, avatar: '' }))}
                    style={{ color: '#DC2626' }}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>

              <span className="badge badge-assigned" style={{ textTransform: 'uppercase' }}>
                {user?.role?.replace('_', ' ') || 'USER'}
              </span>
            </div>

            <div className="form-group mb-3">
              <label className="form-label required">Display Name</label>
              <input
                className="form-input"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your name..."
              />
            </div>

            <div className="form-group mb-3">
              <label className="form-label required">Login Email</label>
              <input
                className="form-input"
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="Enter email address..."
              />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Designation / Title</label>
              <input
                className="form-input"
                value={profileForm.designation}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, designation: e.target.value }))}
                placeholder="e.g. Super Admin, Founder..."
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn btn-primary"
              style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              {savingProfile ? (
                <>
                  <Loader2 className="spinner" size={15} />
                  <span>Saving Profile...</span>
                </>
              ) : (
                <>
                  <Save size={15} />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Fully Editable Company & CRM Preferences Form */}
        <div
          className="card"
          style={{
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            borderTop: '3px solid #2440EB',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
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

            <div className="grid-2" style={{ gap: 16 }}>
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

            <div className="grid-2" style={{ gap: 16 }}>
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
