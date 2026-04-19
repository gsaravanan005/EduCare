import React, { useState, useEffect } from 'react';
import { Save, Bell, Shield, Database, Mail, Globe, Settings as SettingsIcon, Loader2 } from 'lucide-react';
import { settingsService } from '../services/settingsService';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [settings, setSettings] = useState({
    general: { systemName: '', supportEmail: '', timezone: 'Asia/Kolkata', maintenanceMode: false },
    notifications: { emailNotifications: true, smsAlerts: true, pushNotifications: false, dailyDigest: false },
    security: { minPasswordLength: 8, twoFactorAuth: false },
    database: { host: '', dbName: '', username: '', password: '', dailyBackups: true },
    email: { smtpHost: '', smtpPort: 587, smtpUsername: '', smtpPassword: '', useTls: true }
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const data = await settingsService.getSettings();
        setSettings(data);
      } catch (error) {
        console.error('Failed to fetch settings', error);
        setMessage({ type: 'error', text: 'Failed to load settings. Please try again.' });
      } finally {
        setLoading(false);
      }
    };
    
    // Safety timeout to prevent infinite hang
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    fetchSettings();
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      setIsSaving(true);
      setMessage({ type: '', text: '' });
      await settingsService.updateSettings(settings);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Failed to save settings', error);
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
        <p className="text-slate-400 font-bold uppercase tracking-widest animate-pulse">Initializing System Configuration...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in relative z-10 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <SettingsIcon className="mr-3 text-purple-400" size={28} />
            System Settings
          </h1>
          <p className="text-slate-400 mt-1">
            Configure platform parameters and user preferences
          </p>
        </div>
        <div className="flex items-center gap-4">
          {message.text && (
            <span className={`text-xs font-bold px-3 py-1.5 rounded-lg animate-fade-in ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
              {message.text}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-purple-500 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 space-y-2 flex-shrink-0 glass-card p-4 h-fit">
          {[
            { id: 'general', label: 'General', icon: Globe },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'database', label: 'Database', icon: Database },
            { id: 'email', label: 'Email Configuration', icon: Mail },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-semibold ${
                activeTab === tab.id
                  ? 'bg-purple-900/30 text-purple-300 shadow-sm border border-purple-500/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? 'text-purple-400' : 'text-slate-400'} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 glass-card p-6 md:p-8">
          <form className="space-y-6" onSubmit={handleSave}>
            {activeTab === 'general' && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-xl font-bold text-white border-b border-white/10 pb-3 mb-6">General Settings</h2>
                
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">System Name</label>
                  <input 
                    type="text" 
                    value={settings.general.systemName}
                    onChange={(e) => handleInputChange('general', 'systemName', e.target.value)}
                    className="input-field"
                    placeholder="e.g. Educare Smart Campus"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Support Email</label>
                  <input 
                    type="email" 
                    value={settings.general.supportEmail}
                    onChange={(e) => handleInputChange('general', 'supportEmail', e.target.value)}
                    className="input-field"
                    placeholder="support@example.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Timezone</label>
                  <select 
                    value={settings.general.timezone}
                    onChange={(e) => handleInputChange('general', 'timezone', e.target.value)}
                    className="input-field"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                
                <div className="pt-4">
                  <div className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <div>
                      <h3 className="font-bold text-white">Maintenance Mode</h3>
                      <p className="text-sm text-slate-400">Temporarily disable access to non-admins</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.general.maintenanceMode}
                        onChange={(e) => handleInputChange('general', 'maintenanceMode', e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'notifications' && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-xl font-bold text-white border-b border-white/10 pb-3 mb-6">Notification Preferences</h2>
                
                <div className="space-y-4">
                  {[
                    { id: 'emailNotifications', title: "Email Notifications", desc: "Send emails for new complaints and passes" },
                    { id: 'smsAlerts', title: "SMS Alerts", desc: "Send SMS for critical issues and gate pass approvals" },
                    { id: 'pushNotifications', title: "Push Notifications", desc: "Enable browser push notifications" },
                    { id: 'dailyDigest', title: "Daily Digest", desc: "Send a daily summary to admins" }
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                      <div>
                        <h3 className="font-bold text-white">{item.title}</h3>
                        <p className="text-sm text-slate-400">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settings.notifications[item.id]}
                          onChange={(e) => handleInputChange('notifications', item.id, e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-xl font-bold text-white border-b border-white/10 pb-3 mb-6">Security Settings</h2>
                
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Minimum Password Length</label>
                  <input 
                    type="number" 
                    value={settings.security.minPasswordLength}
                    onChange={(e) => handleInputChange('security', 'minPasswordLength', parseInt(e.target.value))}
                    min="6"
                    max="32"
                    className="input-field"
                  />
                </div>

                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <div>
                      <h3 className="font-bold text-white">Two-Factor Authentication (2FA)</h3>
                      <p className="text-sm text-slate-400">Require 2FA for all admin accounts</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.security.twoFactorAuth}
                        onChange={(e) => handleInputChange('security', 'twoFactorAuth', e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'database' && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-xl font-bold text-white border-b border-white/10 pb-3 mb-6">Database Configuration</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Database Host</label>
                    <input 
                      type="text" 
                      value={settings.database.host}
                      onChange={(e) => handleInputChange('database', 'host', e.target.value)}
                      className="input-field"
                      placeholder="mongodb://localhost:27017"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Database Name</label>
                    <input 
                      type="text" 
                      value={settings.database.dbName}
                      onChange={(e) => handleInputChange('database', 'dbName', e.target.value)}
                      className="input-field"
                      placeholder="educare_db"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Database Username</label>
                    <input 
                      type="text" 
                      value={settings.database.username}
                      onChange={(e) => handleInputChange('database', 'username', e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">Database Password</label>
                    <input 
                      type="password" 
                      value={settings.database.password}
                      onChange={(e) => handleInputChange('database', 'password', e.target.value)}
                      className="input-field"
                      placeholder="********"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <div>
                      <h4 className="font-bold text-white">Enable Daily Backups</h4>
                      <p className="text-sm text-slate-400">Automatically backup database every night at 2:00 AM</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.database.dailyBackups}
                        onChange={(e) => handleInputChange('database', 'dailyBackups', e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'email' && (
              <div className="space-y-6 animate-fade-in">
                <h2 className="text-xl font-bold text-white border-b border-white/10 pb-3 mb-6">Email SMTP Configuration</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">SMTP Host</label>
                    <input 
                      type="text" 
                      value={settings.email.smtpHost}
                      onChange={(e) => handleInputChange('email', 'smtpHost', e.target.value)}
                      className="input-field"
                      placeholder="smtp.gmail.com"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">SMTP Port</label>
                    <input 
                      type="number" 
                      value={settings.email.smtpPort}
                      onChange={(e) => handleInputChange('email', 'smtpPort', parseInt(e.target.value))}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">SMTP Username</label>
                    <input 
                      type="email" 
                      value={settings.email.smtpUsername}
                      onChange={(e) => handleInputChange('email', 'smtpUsername', e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider text-[10px]">SMTP Password / App Password</label>
                    <input 
                      type="password" 
                      value={settings.email.smtpPassword}
                      onChange={(e) => handleInputChange('email', 'smtpPassword', e.target.value)}
                      className="input-field"
                      placeholder="********"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <div>
                      <h4 className="font-bold text-white">Use Secure Connection (TLS)</h4>
                      <p className="text-sm text-slate-400">Required by most modern email providers</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.email.useTls}
                        onChange={(e) => handleInputChange('email', 'useTls', e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
