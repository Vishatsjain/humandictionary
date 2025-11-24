import { useEffect, useState } from 'react';
import { Clock, PlayCircle } from 'lucide-react';
import api from '../lib/axios';
import { formatDistanceToNow } from 'date-fns';

export default function Stories() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const response = await api.get('/posts/stories');
      setStories(response.data.data || []);
    } catch (error) {
      console.error('Failed to load stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeRemaining = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m remaining`;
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
        <h1 className="text-4xl font-light tracking-wide" style={{ color: '#4A4238' }}>stories</h1>
        <p className="font-light mt-1" style={{ color: '#B39B8D' }}>{stories.length} active moments</p>
      </div>

      {/* Stories Grid */}
      {stories.length === 0 ? (
        <div className="rounded-3xl soft-shadow p-16 text-center" style={{ backgroundColor: '#FFFCF7' }}>
          <Clock className="w-16 h-16 mx-auto mb-6" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
          <h2 className="text-2xl font-light mb-3" style={{ color: '#4A4238' }}>No Active Stories</h2>
          <p className="font-light" style={{ color: '#B39B8D' }}>
            Stories appear here when synced from Instagram. They expire after 24 hours.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {stories.map((story) => (
            <div
              key={story._id}
              className="group relative aspect-[9/16] rounded-3xl overflow-hidden cursor-pointer soft-shadow"
            >
              {/* Story Image */}
              <img
                src={story.thumbnailUrl || story.mediaUrl}
                alt={`Story by @${story.username}`}
                className="w-full h-full object-cover"
              />

              {/* Video Indicator */}
              {story.mediaType === 'VIDEO' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center">
                    <PlayCircle className="w-8 h-8 text-white" strokeWidth={1.5} />
                  </div>
                </div>
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40">
                {/* Top Info */}
                <div className="absolute top-0 left-0 right-0 p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 organic-blob flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)' }}>
                      <span className="text-white text-xs font-light">
                        {story.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-white text-sm font-light">@{story.username}</span>
                  </div>
                </div>

                {/* Bottom Info */}
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                  <p className="text-xs mb-1 font-light">
                    {formatDistanceToNow(new Date(story.timestamp), { addSuffix: true })}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-light">
                    <Clock className="w-3 h-3" strokeWidth={1.5} />
                    <span>{getTimeRemaining(story.expiresAt)}</span>
                  </div>
                  {story.categories && story.categories.length > 0 && (
                    <div className="mt-2">
                      <span className="px-3 py-1 rounded-full text-xs font-light" style={{ backgroundColor: '#E07856' }}>
                        {story.categories[0].replace('_', ' ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hover Effect */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition" />
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-900">
          <Clock className="w-4 h-4 inline mr-1" />
          Stories are automatically synced from your Instagram account and expire after 24 hours, just like on Instagram.
        </p>
      </div>
    </div>
  );
}
