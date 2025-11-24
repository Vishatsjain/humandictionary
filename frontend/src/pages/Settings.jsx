import { useState, useEffect } from 'react';
import { Save, Key, Database, RefreshCw, Sparkles } from 'lucide-react';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';

export default function Settings() {
  const { user, updateUser } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    llmProvider: user?.settings?.llmProvider || 'openai',
    llmModel: user?.settings?.llmModel || 'gpt-4o-mini',
    llmApiKey: user?.settings?.llmApiKey || '',
    llmBaseUrl: user?.settings?.llmBaseUrl || 'https://api.openai.com/v1',
    retentionDays: user?.settings?.retentionDays || 0,
    autoSync: user?.settings?.autoSync || false,
    syncFrequency: user?.settings?.syncFrequency || 'manual',
    enableOCR: user?.settings?.enableOCR !== false,
    enableAutoTagging: user?.settings?.enableAutoTagging !== false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      // Update profile
      await api.put('/auth/profile', {
        name: formData.name,
      });

      // Update settings
      await api.put('/auth/settings', {
        llmProvider: formData.llmProvider,
        llmModel: formData.llmModel,
        llmApiKey: formData.llmApiKey,
        llmBaseUrl: formData.llmBaseUrl,
        retentionDays: parseInt(formData.retentionDays),
        autoSync: formData.autoSync,
        syncFrequency: formData.syncFrequency,
        enableOCR: formData.enableOCR,
        enableAutoTagging: formData.enableAutoTagging,
      });

      // Update local user data
      const profileRes = await api.get('/auth/profile');
      updateUser(profileRes.data.data);

      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to save settings: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-light tracking-wide" style={{ color: '#4A4238' }}>settings</h1>
        <p className="font-light mt-1" style={{ color: '#B39B8D' }}>Manage your preferences</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Settings */}
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <h2 className="text-xl font-light tracking-wide mb-4" style={{ color: '#4A4238' }}>Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
            </div>
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-2xl font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#B39B8D' }}
              />
            </div>
          </div>
        </div>

        {/* LLM Settings */}
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5" style={{ color: '#E07856' }} strokeWidth={1.5} />
            <h2 className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>LLM Configuration</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Provider
              </label>
              <select
                value={formData.llmProvider}
                onChange={(e) => setFormData({ ...formData, llmProvider: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              >
                <option value="openai">OpenAI</option>
                <option value="custom">Custom HTTP Provider</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Model
              </label>
              <input
                type="text"
                value={formData.llmModel}
                onChange={(e) => setFormData({ ...formData, llmModel: e.target.value })}
                placeholder="gpt-4o-mini"
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
            </div>
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                <Key className="w-4 h-4 inline mr-1" strokeWidth={1.5} />
                API Key
              </label>
              <input
                type="password"
                value={formData.llmApiKey}
                onChange={(e) => setFormData({ ...formData, llmApiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
              <p className="mt-1 text-xs font-light" style={{ color: '#B39B8D' }}>
                Your API key is stored securely and never shared
              </p>
            </div>
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Base URL
              </label>
              <input
                type="url"
                value={formData.llmBaseUrl}
                onChange={(e) => setFormData({ ...formData, llmBaseUrl: e.target.value })}
                placeholder="https://api.openai.com/v1"
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-5 h-5" style={{ color: '#E07856' }} strokeWidth={1.5} />
            <h2 className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>Data Management</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                Data Retention (Days)
              </label>
              <input
                type="number"
                value={formData.retentionDays}
                onChange={(e) => setFormData({ ...formData, retentionDays: e.target.value })}
                min="0"
                className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
              <p className="mt-1 text-xs font-light" style={{ color: '#B39B8D' }}>
                Set to 0 to keep data indefinitely
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-light" style={{ color: '#4A4238' }}>Enable OCR</p>
                <p className="text-xs font-light" style={{ color: '#B39B8D' }}>Extract text from images</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.enableOCR}
                  onChange={(e) => setFormData({ ...formData, enableOCR: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" style={{ backgroundColor: formData.enableOCR ? '#9CAF88' : '#D4C5B0' }}></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-light" style={{ color: '#4A4238' }}>Enable Auto-Tagging</p>
                <p className="text-xs font-light" style={{ color: '#B39B8D' }}>Automatically categorize posts</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.enableAutoTagging}
                  onChange={(e) => setFormData({ ...formData, enableAutoTagging: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" style={{ backgroundColor: formData.enableAutoTagging ? '#9CAF88' : '#D4C5B0' }}></div>
              </label>
            </div>
          </div>
        </div>

        {/* Sync Settings */}
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center gap-2 mb-4">
            <RefreshCw className="w-5 h-5" style={{ color: '#E07856' }} strokeWidth={1.5} />
            <h2 className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>Sync Settings</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-light" style={{ color: '#4A4238' }}>Auto Sync</p>
                <p className="text-xs font-light" style={{ color: '#B39B8D' }}>Automatically sync on schedule</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.autoSync}
                  onChange={(e) => setFormData({ ...formData, autoSync: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" style={{ backgroundColor: formData.autoSync ? '#9CAF88' : '#D4C5B0' }}></div>
              </label>
            </div>
            {formData.autoSync && (
              <div>
                <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                  Sync Frequency
                </label>
                <select
                  value={formData.syncFrequency}
                  onChange={(e) => setFormData({ ...formData, syncFrequency: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl outline-none font-light"
                  style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
                >
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="p-4 rounded-2xl font-light" style={{ backgroundColor: message.includes('success') ? '#E8F0E4' : '#FFF0ED', color: message.includes('success') ? '#7A8450' : '#E07856' }}>
            {message}
          </div>
        )}

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl transition disabled:opacity-50 font-light tracking-wide"
          style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
        >
          <Save className="w-5 h-5" strokeWidth={1.5} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
