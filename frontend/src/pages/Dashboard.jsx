import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Image, Clock, Instagram, RefreshCw, TrendingUp, Calendar } from 'lucide-react';
import api from '../lib/axios';
import { format } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, accountsRes, postsRes] = await Promise.all([
        api.get('/posts/stats'),
        api.get('/instagram/accounts'),
        api.get('/posts?limit=6'),
      ]);
      setStats(statsRes.data.data);
      setAccounts(accountsRes.data.data);
      setRecentPosts(postsRes.data.data.posts || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async (accountId) => {
    try {
      await api.post(`/instagram/accounts/${accountId}/sync`);
      alert('Sync started! This may take a few minutes.');
      loadDashboard();
    } catch (error) {
      alert('Failed to start sync: ' + (error.response?.data?.message || 'Unknown error'));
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
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>memories</h1>
        <p className="font-light" style={{ color: '#B39B8D' }}>Your Instagram story preserved</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-light tracking-wide" style={{ color: '#B39B8D' }}>Total Posts</p>
              <p className="text-4xl font-light mt-2" style={{ color: '#4A4238' }}>{stats?.totalPosts || 0}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#E8F0E4' }}>
              <Image className="w-7 h-7" style={{ color: '#9CAF88' }} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-light tracking-wide" style={{ color: '#B39B8D' }}>Stories</p>
              <p className="text-4xl font-light mt-2" style={{ color: '#4A4238' }}>{stats?.totalStories || 0}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#FFF0ED' }}>
              <Clock className="w-7 h-7" style={{ color: '#E07856' }} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-light tracking-wide" style={{ color: '#B39B8D' }}>Categories</p>
              <p className="text-4xl font-light mt-2" style={{ color: '#4A4238' }}>{stats?.categories?.length || 0}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#F8EDE0' }}>
              <TrendingUp className="w-7 h-7" style={{ color: '#C67B5C' }} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-light tracking-wide" style={{ color: '#B39B8D' }}>This Month</p>
              <p className="text-4xl font-light mt-2" style={{ color: '#4A4238' }}>{stats?.thisMonth || 0}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#E8F0E4' }}>
              <Calendar className="w-7 h-7" style={{ color: '#7A8450' }} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      {/* Instagram Accounts */}
      <div className="rounded-3xl soft-shadow" style={{ backgroundColor: '#FFFCF7' }}>
        <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid #F5F1E8' }}>
          <h2 className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>Instagram Accounts</h2>
          <Link 
            to="/instagram" 
            className="text-sm font-light hover:opacity-70 transition"
            style={{ color: '#7A8450' }}
          >
            Manage
          </Link>
        </div>
        <div className="p-6">
          {accounts.length === 0 ? (
            <div className="text-center py-12">
              <Instagram className="w-14 h-14 mx-auto mb-4" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
              <p className="font-light mb-6" style={{ color: '#B39B8D' }}>No Instagram accounts connected</p>
              <Link 
                to="/instagram"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl transition font-light"
                style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)', color: '#FFFCF7' }}
              >
                <Instagram className="w-4 h-4" strokeWidth={1.5} />
                Connect Account
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {accounts.map((account) => (
                <div key={account._id} className="flex items-center justify-between p-5 rounded-2xl" style={{ backgroundColor: '#F5F1E8' }}>
                  <div className="flex items-center gap-4">
                    <img 
                      src={account.profilePictureUrl || 'https://via.placeholder.com/48'} 
                      alt={account.username}
                      className="w-14 h-14 rounded-full"
                    />
                    <div>
                      <p className="font-light" style={{ color: '#4A4238' }}>@{account.username}</p>
                      <p className="text-sm font-light" style={{ color: '#B39B8D' }}>
                        {account.totalPostsSynced} posts • Last sync: {
                          account.lastSyncAt 
                            ? format(new Date(account.lastSyncAt), 'MMM d, h:mm a')
                            : 'Never'
                        }
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSync(account._id)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-2xl transition font-light"
                    style={{ backgroundColor: '#FFFCF7', color: '#7A8450' }}
                  >
                    <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                    Sync
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Posts */}
      <div className="rounded-3xl soft-shadow" style={{ backgroundColor: '#FFFCF7' }}>
        <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid #F5F1E8' }}>
          <h2 className="text-xl font-light tracking-wide" style={{ color: '#4A4238' }}>Recent Posts</h2>
          <Link 
            to="/posts" 
            className="text-sm font-light hover:opacity-70 transition"
            style={{ color: '#7A8450' }}
          >
            View All
          </Link>
        </div>
        <div className="p-6">
          {recentPosts.length === 0 ? (
            <div className="text-center py-12 font-light" style={{ color: '#B39B8D' }}>
              No posts yet. Connect an Instagram account to get started.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentPosts.map((post) => (
                <Link 
                  key={post._id}
                  to={`/posts/${post._id}`}
                  className="group aspect-square rounded-2xl overflow-hidden relative"
                >
                  <img 
                    src={post.thumbnailUrl || post.mediaUrl} 
                    alt={post.caption?.substring(0, 50) || 'Post'}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
