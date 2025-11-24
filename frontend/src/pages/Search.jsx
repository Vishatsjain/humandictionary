import { useState } from 'react';
import { Search as SearchIcon, Filter, Calendar, Tag } from 'lucide-react';
import api from '../lib/axios';
import { format } from 'date-fns';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    startDate: '',
    endDate: '',
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const params = {
        q: query,
        ...filters,
      };
      const response = await api.get('/search/posts', { params });
      setResults(response.data.data.results || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-light tracking-wide" style={{ color: '#4A4238' }}>search</h1>
        <p className="font-light mt-1" style={{ color: '#B39B8D' }}>Find your memories</p>
      </div>

      {/* Search Bar */}
      <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
        <form onSubmit={handleSearch} className="space-y-5">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#B39B8D' }} strokeWidth={1.5} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search captions, tags, detected text..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none transition font-light"
              style={{ 
                backgroundColor: '#F5F1E8',
                color: '#4A4238',
                border: '1px solid transparent'
              }}
              onFocus={(e) => e.target.style.border = '1px solid #9CAF88'}
              onBlur={(e) => e.target.style.border = '1px solid transparent'}
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                <Tag className="w-4 h-4 inline mr-1" strokeWidth={1.5} />
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              >
                <option value="">All Categories</option>
                <option value="trip">Trip</option>
                <option value="birthday">Birthday</option>
                <option value="new_job">New Job</option>
                <option value="graduation">Graduation</option>
                <option value="wedding">Wedding</option>
                <option value="food">Food</option>
                <option value="selfie">Selfie</option>
                <option value="event">Event</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                <Calendar className="w-4 h-4 inline mr-1" strokeWidth={1.5} />
                Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
            </div>

            <div>
              <label className="block text-sm font-light tracking-wide mb-2" style={{ color: '#4A4238' }}>
                <Calendar className="w-4 h-4 inline mr-1" strokeWidth={1.5} />
                End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl outline-none font-light"
                style={{ backgroundColor: '#F5F1E8', color: '#4A4238', border: '1px solid transparent' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl font-light tracking-wide transition disabled:opacity-50"
            style={{ 
              background: 'linear-gradient(135deg, #9CAF88 0%, #7A8450 100%)',
              color: '#FFFCF7'
            }}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="rounded-3xl soft-shadow p-6" style={{ backgroundColor: '#FFFCF7' }}>
          <h2 className="text-xl font-light mb-6" style={{ color: '#4A4238' }}>
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((post) => (
              <div
                key={post._id}
                className="group aspect-square rounded-2xl overflow-hidden relative cursor-pointer soft-shadow"
              >
                <img
                  src={post.thumbnailUrl || post.mediaUrl}
                  alt={post.caption?.substring(0, 50) || 'Post'}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition">
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <p className="text-xs line-clamp-2">{post.caption}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
