import { useEffect, useState } from 'react';
import { Filter, Grid, List, Heart, MessageCircle, ExternalLink } from 'lucide-react';
import api from '../lib/axios';
import { format } from 'date-fns';

const categories = ['all', 'trip', 'birthday', 'new_job', 'graduation', 'wedding', 'food', 'selfie', 'event', 'other'];

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    loadPosts();
  }, [selectedCategory]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
      const response = await api.get('/posts', { params });
      setPosts(response.data.data || []);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-light tracking-wide" style={{ color: '#4A4238' }}>posts</h1>
          <p className="font-light mt-1" style={{ color: '#B39B8D' }}>{posts.length} memories found</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className="p-2.5 rounded-2xl transition"
            style={{ 
              backgroundColor: viewMode === 'grid' ? '#E8F0E4' : 'transparent',
              color: viewMode === 'grid' ? '#9CAF88' : '#B39B8D'
            }}
          >
            <Grid className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className="p-2.5 rounded-2xl transition"
            style={{ 
              backgroundColor: viewMode === 'list' ? '#E8F0E4' : 'transparent',
              color: viewMode === 'list' ? '#9CAF88' : '#B39B8D'
            }}
          >
            <List className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
          <span className="font-light tracking-wide" style={{ color: '#4A4238' }}>Filter by Category</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="px-5 py-2.5 rounded-2xl text-sm font-light tracking-wide transition"
              style={{
                backgroundColor: selectedCategory === cat ? '#9CAF88' : '#F5F1E8',
                color: selectedCategory === cat ? '#FFFCF7' : '#4A4238'
              }}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid/List */}
      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12" style={{ border: '2px solid transparent', borderTopColor: '#9CAF88' }}></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl soft-shadow p-16 text-center" style={{ backgroundColor: '#FFFCF7' }}>
          <p className="font-light" style={{ color: '#B39B8D' }}>No posts found</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {posts.map((post) => (
            <div
              key={post._id}
              onClick={() => setSelectedPost(post)}
              className="group aspect-square rounded-2xl overflow-hidden relative cursor-pointer soft-shadow"
            >
              <img
                src={post.thumbnailUrl || post.mediaUrl}
                alt={post.caption?.substring(0, 50) || 'Post'}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition">
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="flex items-center gap-4 text-sm">
                    {post.likeCount > 0 && (
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {post.likeCount}
                      </span>
                    )}
                    {post.commentsCount > 0 && (
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {post.commentsCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex gap-6">
                <img
                  src={post.thumbnailUrl || post.mediaUrl}
                  alt={post.caption?.substring(0, 50) || 'Post'}
                  className="w-48 h-48 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900">@{post.username}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(post.timestamp), 'MMM d, yyyy • h:mm a')}
                      </p>
                    </div>
                    {post.permalink && (
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:text-purple-700"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                  <p className="text-gray-700 mb-3 line-clamp-3">{post.caption}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.categories?.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"
                      >
                        {cat.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {post.likeCount > 0 && (
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {post.likeCount}
                      </span>
                    )}
                    {post.commentsCount > 0 && (
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {post.commentsCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid md:grid-cols-2 gap-6 p-6">
              <div>
                <img
                  src={selectedPost.mediaUrl}
                  alt={selectedPost.caption?.substring(0, 50) || 'Post'}
                  className="w-full rounded-lg"
                />
              </div>
              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-gray-900 mb-1">@{selectedPost.username}</p>
                  <p className="text-sm text-gray-500">
                    {format(new Date(selectedPost.timestamp), 'MMMM d, yyyy • h:mm a')}
                  </p>
                </div>
                {selectedPost.caption && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Caption</h3>
                    <p className="text-gray-700">{selectedPost.caption}</p>
                  </div>
                )}
                {selectedPost.categories && selectedPost.categories.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Categories</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedPost.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                        >
                          {cat.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedPost.tags && selectedPost.tags.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedPost.tags.map((tag) => (
                        <span key={tag} className="text-sm text-gray-600">#{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedPost.ocrText && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Detected Text</h3>
                    <p className="text-gray-700 text-sm">{selectedPost.ocrText}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
