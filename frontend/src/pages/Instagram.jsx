import { useState, useEffect } from 'react';
import { Instagram, Plus, RefreshCw, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '../lib/axios';
import { format } from 'date-fns';

export default function InstagramPage() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState({});

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const response = await api.get('/instagram/accounts');
      setAccounts(response.data.data);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = () => {
    // In production, this would initiate OAuth flow
    alert('Instagram OAuth integration requires app credentials. For demo, accounts are pre-connected via seed data.');
  };

  const handleSync = async (accountId) => {
    setSyncing({ ...syncing, [accountId]: true });
    try {
      await api.post(`/instagram/accounts/${accountId}/sync`);
      alert('Sync started successfully! This may take a few minutes.');
      setTimeout(loadAccounts, 2000);
    } catch (error) {
      alert('Failed to start sync: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setSyncing({ ...syncing, [accountId]: false });
    }
  };

  const handleDisconnect = async (accountId) => {
    if (!confirm('Are you sure you want to disconnect this account?')) return;

    try {
      await api.delete(`/instagram/accounts/${accountId}`);
      loadAccounts();
    } catch (error) {
      alert('Failed to disconnect: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12" style={{ border: '2px solid transparent', borderTopColor: '#9CAF88' }}></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-light tracking-wide" style={{ color: '#4A4238' }}>accounts</h1>
          <p className="font-light mt-1" style={{ color: '#B39B8D' }}>Manage your Instagram connections</p>
        </div>
        <button
          onClick={handleConnect}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl transition font-light"
          style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
        >
          <Plus className="w-5 h-5" strokeWidth={1.5} />
          Connect
        </button>
      </div>

      {/* Accounts List */}
      {accounts.length === 0 ? (
        <div className="rounded-3xl soft-shadow p-16 text-center" style={{ backgroundColor: '#FFFCF7' }}>
          <Instagram className="w-16 h-16 mx-auto mb-6" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
          <h2 className="text-2xl font-light mb-3" style={{ color: '#4A4238' }}>No accounts connected</h2>
          <p className="font-light mb-8" style={{ color: '#B39B8D' }}>
            Connect your Instagram Business or Creator account to start syncing.
          </p>
          <button
            onClick={handleConnect}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl transition font-light"
            style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
          >
            <Instagram className="w-5 h-5" strokeWidth={1.5} />
            Connect Account
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {accounts.map((account) => (
            <div
              key={account._id}
              className="rounded-3xl soft-shadow p-6"
              style={{ backgroundColor: '#FFFCF7' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <img
                    src={account.profilePictureUrl || 'https://via.placeholder.com/64'}
                    alt={account.username}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-light" style={{ color: '#4A4238' }}>
                        @{account.username}
                      </h3>
                      {account.isActive ? (
                        <CheckCircle className="w-5 h-5" style={{ color: '#9CAF88' }} strokeWidth={1.5} />
                      ) : (
                        <XCircle className="w-5 h-5" style={{ color: '#E07856' }} strokeWidth={1.5} />
                      )}
                    </div>
                    <p className="text-sm font-light mb-3" style={{ color: '#B39B8D' }}>
                      {account.accountType} Account
                    </p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm font-light">
                      <div>
                        <span style={{ color: '#B39B8D' }}>Total Posts:</span>
                        <span className="ml-2" style={{ color: '#4A4238' }}>
                          {account.totalPostsSynced || 0}
                        </span>
                      </div>
                      <div>
                        <span style={{ color: '#B39B8D' }}>Total Stories:</span>
                        <span className="ml-2" style={{ color: '#4A4238' }}>
                          {account.totalStoriesSynced || 0}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span style={{ color: '#B39B8D' }}>Last Sync:</span>
                        <span className="ml-2" style={{ color: '#4A4238' }}>
                          {account.lastSyncAt
                            ? format(new Date(account.lastSyncAt), 'MMM d, yyyy • h:mm a')
                            : 'Never'}
                        </span>
                      </div>
                      {account.lastSyncStatus && (
                        <div className="col-span-2">
                          <span style={{ color: '#B39B8D' }}>Status:</span>
                          <span
                            className="ml-2"
                            style={{
                              color: account.lastSyncStatus === 'success'
                                ? '#9CAF88'
                                : account.lastSyncStatus === 'failed'
                                ? '#E07856'
                                : '#C67B5C'
                            }}
                          >
                            {account.lastSyncStatus}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSync(account._id)}
                    disabled={syncing[account._id]}
                    className="flex items-center gap-2 px-4 py-2 rounded-2xl transition disabled:opacity-50 font-light"
                    style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing[account._id] ? 'animate-spin' : ''}`} strokeWidth={1.5} />
                    Sync
                  </button>
                  <button
                    onClick={() => handleDisconnect(account._id)}
                    className="p-2 rounded-2xl transition"
                    style={{ color: '#E07856', backgroundColor: '#FFF0ED' }}
                  >
                    <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="rounded-3xl p-6" style={{ backgroundColor: '#E8F0E4' }}>
        <h3 className="text-sm font-light tracking-wide mb-3" style={{ color: '#4A4238' }}>About Instagram Integration</h3>
        <ul className="text-sm font-light space-y-1" style={{ color: '#7A8450' }}>
          <li>• Requires Instagram Business or Creator account</li>
          <li>• Syncs posts and stories automatically</li>
          <li>• OCR and auto-tagging applied to all media</li>
          <li>• Stories are kept until they expire (24 hours)</li>
        </ul>
      </div>
    </div>
  );
}
