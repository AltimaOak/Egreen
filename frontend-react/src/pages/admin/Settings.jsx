import React, { useState, useEffect } from 'react';
import { settingsService } from '../../services/settingsService';
import { useAdmin } from '../../contexts/AdminContext';
import { useTheme } from '../../contexts/ThemeContext';
import { FormSkeleton } from '../../components/admin/Skeleton';
import {
  Card, Button, Collapsible, Input, Select, Textarea, AdminPageHeader, Tabs, Badge,
} from '../../components/admin/UI';
import { Save, Upload, Bell, Layout, Settings as SettingsIcon } from 'lucide-react';

const TABS = ['General', 'Appearance', 'Site Info', 'Notifications'];

const COLORS = [
  { value: '#16A34A', label: 'Green' },
  { value: '#2563EB', label: 'Blue' },
  { value: '#8B5CF6', label: 'Purple' },
  { value: '#F59E0B', label: 'Amber' },
  { value: '#EF4444', label: 'Red' },
  { value: '#0F291E', label: 'Dark Emerald' },
];

const Settings = () => {
  const { showToast } = useAdmin();
  const { refreshTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('General');

  const [websiteName, setWebsiteName]       = useState('');
  const [logoText, setLogoText]             = useState('');
  const [primaryColor, setPrimaryColor]     = useState('#16A34A');
  const [secondaryColor, setSecondaryColor] = useState('#0F291E');
  const [footerText, setFooterText]         = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [theme, setTheme]                   = useState('light');
  const [storeEmail, setStoreEmail]         = useState('');
  const [storePhone, setStorePhone]         = useState('');
  const [storeAddress, setStoreAddress]     = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const d = await settingsService.getSettings();
      setWebsiteName(d.websiteName || '');
      setLogoText(d.logoText || '');
      setPrimaryColor(d.primaryColor || '#16A34A');
      setSecondaryColor(d.secondaryColor || '#0F291E');
      setFooterText(d.footerText || '');
      setMaintenanceMode(d.maintenanceMode || false);
      setStoreEmail(d.storeEmail || '');
      setStorePhone(d.storePhone || '');
      setStoreAddress(d.storeAddress || '');
      setTheme(d.theme || 'light');
    } catch { showToast('Failed to load settings.', 'error'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    showToast('Saving…', 'loading');
    try {
      await settingsService.updateSettings({ websiteName, logoText, primaryColor, secondaryColor, footerText, maintenanceMode, storeEmail, storePhone, storeAddress, theme });
      showToast('Settings saved successfully', 'success');
      refreshTheme();
    } catch { showToast('Failed to save settings.', 'error'); }
  };

  if (loading) return <FormSkeleton />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <AdminPageHeader
        title="Settings"
        subtitle="Configure store details, theme, and admin credentials."
        action={
          <Button variant="primary" icon={<Save size={15} />} onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Tabs */}
      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {/* General */}
      {activeTab === 'General' && (
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Store Info */}
            <Collapsible title="Store Information" icon={<SettingsIcon />} defaultOpen>
              <Input label="Store Name" value={websiteName} onChange={e => { setWebsiteName(e.target.value); setLogoText(e.target.value); }} required />
              <Input label="Store Email" type="email" value={storeEmail} onChange={e => setStoreEmail(e.target.value)} required />
              <Input label="Store Phone" value={storePhone} onChange={e => setStorePhone(e.target.value)} />
              <Textarea label="Store Address" value={storeAddress} onChange={e => setStoreAddress(e.target.value)} rows={3} />
            </Collapsible>


            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Logo preview */}
              <Collapsible title="Store Logo Preview" icon={<Layout />} defaultOpen>
                <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', padding: 24, textAlign: 'center', marginBottom: 12, background: 'var(--color-background)' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '1.1rem', color: 'var(--color-text)' }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: primaryColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>E</div>
                    {websiteName || 'Egreen'}
                  </div>
                </div>
                <Button variant="secondary" size="sm" icon={<Upload size={14} />} className="w-full" type="button">Upload Logo</Button>
              </Collapsible>

              {/* Theme Colors */}
              <Collapsible title="Brand Colors" icon={<SettingsIcon />} defaultOpen>
                <div className="admin-color-selectors" style={{ marginBottom: 12 }}>
                  {COLORS.map(c => (
                    <div
                      key={c.value}
                      title={c.label}
                      onClick={() => setPrimaryColor(c.value)}
                      className={`admin-color-circle${primaryColor === c.value ? ' active' : ''}`}
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>
                <Input label="Hex Value" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} placeholder="#2563EB" />
              </Collapsible>

              {/* Maintenance */}
              <Collapsible title="Maintenance Mode" icon={<Layout />} defaultOpen>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', background: maintenanceMode ? 'rgba(245,158,11,0.06)' : 'var(--color-background)' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text)' }}>Disable public frontend</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: 2 }}>Visitors will see a maintenance page</div>
                  </div>
                  <label className="admin-toggle-switch">
                    <input type="checkbox" id="settings_maintenance_mode" name="maintenance_mode" checked={maintenanceMode} onChange={e => setMaintenanceMode(e.target.checked)} />
                    <span className="admin-toggle-slider" />
                  </label>
                </div>
              </Collapsible>
            </div>
          </div>
        </form>
      )}

      {/* Appearance */}
      {activeTab === 'Appearance' && (
        <Card title="Appearance Overrides" subtitle="Banner and media configuration">
          <Input id="settings_header_banner" name="header_banner" label="Header Banner Image URL" defaultValue="/assets/hero_mini_pcs.png" />
          <div style={{ marginTop: 8 }}>
            <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={handleSave}>Save Changes</Button>
          </div>
        </Card>
      )}

      {/* Site Info */}
      {activeTab === 'Site Info' && (
        <Card title="Site Information" subtitle="SEO and compliance details">
          <Textarea id="settings_footer_seo" name="footer_seo" label="Footer / SEO Description" value={footerText} onChange={e => setFooterText(e.target.value)} rows={5} />
          <div style={{ marginTop: 8 }}>
            <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={handleSave}>Save Changes</Button>
          </div>
        </Card>
      )}

      {/* Notifications */}
      {activeTab === 'Notifications' && (
        <Card title="Email Notifications" subtitle="Configure alert preferences">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { id: 'notif-orders',   label: 'Notify when new orders are placed', def: true },
              { id: 'notif-stock',    label: 'Alert when product stock is low',   def: true },
              { id: 'notif-reviews',  label: 'Send review notifications',         def: false },
            ].map(n => (
              <label key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-card)', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--color-text)' }}>
                <input type="checkbox" id={n.id} name={n.id} defaultChecked={n.def} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
                {n.label}
              </label>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default Settings;
