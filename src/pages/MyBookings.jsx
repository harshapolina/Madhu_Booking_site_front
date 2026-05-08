import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { format, parseISO } from 'date-fns';
import { Search, Loader2, Calendar, Clock, Inbox, CheckCircle2, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);

  const fetchBookings = async (searchEmail = '') => {
    try {
      setLoading(true);
      const endpoint = searchEmail ? `/bookings?email=${searchEmail}` : `/bookings`;
      const { data } = await api.get(endpoint);
      setBookings(data);
    } catch (err) {
      toast.error('Failed to fetch bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!email) return;
    setSearched(true);
    fetchBookings(email);
  };

  const handleClear = () => {
    setEmail('');
    setSearched(false);
    fetchBookings();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
            <CheckCircle2 size={12} />
            Confirmed
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            <CheckCircle2 size={12} />
            Completed
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
            <Clock3 size={12} />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">My Bookings</h1>
        <p className="text-gray-600 max-w-lg mx-auto">
          Enter your email address to view all your upcoming and past expert sessions.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              required
              className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading || !email}
              className="px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-70 flex items-center justify-center gap-2 min-w-[140px]"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Find Bookings'}
            </button>
            {searched && (
              <button
                type="button"
                onClick={handleClear}
                className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center my-12">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
        </div>
      ) : (
        bookings.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="p-4 font-medium">Expert</th>
                    <th className="p-4 font-medium">Date & Time</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Booked On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {booking.expertId?.image && (
                            <img 
                              src={booking.expertId.image} 
                              alt={booking.expertId.name} 
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{booking.expertId?.name || 'Unknown Expert'}</p>
                            <p className="text-xs text-gray-500">{booking.expertId?.category || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-1.5 text-sm text-gray-900 font-medium">
                            <Calendar size={14} className="text-primary" />
                            {format(parseISO(booking.date), 'MMM d, yyyy')}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock size={14} />
                            {booking.timeSlot}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        {getStatusBadge(booking.status)}
                      </td>
                      <td className="p-4 text-sm text-gray-500">
                        {format(new Date(booking.createdAt), 'MMM d, yyyy')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Inbox className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500">
              {searched ? `We couldn't find any bookings associated with "${email}".` : 'There are currently no bookings in the system.'}
            </p>
          </div>
        )
      )}
    </div>
  );
};

export default MyBookings;
