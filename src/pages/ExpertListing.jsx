import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import ExpertCard from '../components/ExpertCard';
import { Search, Filter, Loader2, AlertCircle } from 'lucide-react';

const ExpertListing = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const categories = ['Medical', 'Technology', 'Business', 'Design'];

  const fetchExperts = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/experts?page=${page}&search=${search}&category=${category}`);
      setExperts(data.experts);
      setTotalPages(data.pages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch experts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchExperts();
    }, 500);
    return () => clearTimeout(timer);
  }, [search, category, page]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Find Your Expert</h1>
        <p className="text-gray-600 text-lg max-w-2xl">
          Book one-on-one sessions with industry leaders and experts. Get the guidance you need to succeed.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all"
            placeholder="Search experts by name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="relative min-w-[200px]">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="h-5 w-5 text-gray-400" />
          </div>
          <select
            className="block w-full pl-10 pr-8 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm appearance-none bg-white transition-all"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="mt-4 text-gray-500 font-medium">Loading experts...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center max-w-lg mx-auto">
          <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-red-800 mb-1">Oops! Something went wrong</h3>
          <p className="text-red-600 text-sm">{error}</p>
          <button 
            onClick={fetchExperts}
            className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : experts.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-xl p-12 text-center shadow-sm">
          <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No experts found</h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            We couldn't find any experts matching your current filters. Try adjusting your search or category.
          </p>
          {(search || category) && (
            <button 
              onClick={() => { setSearch(''); setCategory(''); }}
              className="mt-6 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {experts.map((expert) => (
              <ExpertCard key={expert._id} expert={expert} />
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="mt-10 flex justify-center gap-2">
              {[...Array(totalPages).keys()].map((x) => (
                <button
                  key={x + 1}
                  onClick={() => setPage(x + 1)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-medium transition-colors ${
                    page === x + 1 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                  }`}
                >
                  {x + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExpertListing;
