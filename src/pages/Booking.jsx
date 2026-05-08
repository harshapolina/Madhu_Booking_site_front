import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { format, parseISO } from 'date-fns';
import { User, Mail, Phone, FileText, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Booking = () => {
  const { expertId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const date = searchParams.get('date');
  const timeSlot = searchParams.get('slot');

  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });

  useEffect(() => {
    if (!date || !timeSlot) {
      navigate(`/experts/${expertId}`);
      return;
    }

    const fetchExpert = async () => {
      try {
        const { data } = await api.get(`/experts/${expertId}`);
        setExpert(data);
        
        // Verify slot is still available
        const dateObj = data.availableSlots.find(d => d.date === date);
        if (!dateObj || !dateObj.slots.includes(timeSlot)) {
          setError('This time slot is no longer available. Please select another one.');
        }
      } catch (err) {
        setError('Failed to load expert details');
      } finally {
        setLoading(false);
      }
    };

    fetchExpert();
  }, [expertId, date, timeSlot, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await api.post('/bookings', {
        expertId,
        date,
        timeSlot,
        ...formData
      });
      
      setSuccess(true);
      toast.success('Booking confirmed successfully!');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create booking';
      toast.error(errorMsg);
      if (err.response?.status === 409) {
        setError(errorMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">Preparing booking...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto mt-10">
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 shadow-sm">
          <div className="mx-auto w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Booking Confirmed!</h2>
          <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
            Your session with {expert?.name} has been successfully booked for {format(parseISO(date), 'MMMM d, yyyy')} at {timeSlot}.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate('/my-bookings')}
              className="px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors"
            >
              View My Bookings
            </button>
            <button 
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors font-medium text-sm"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 bg-gray-50 border-b border-gray-100 flex items-center gap-4">
          <img 
            src={expert?.image} 
            alt={expert?.name} 
            className="w-16 h-16 rounded-full object-cover shadow-sm"
          />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Booking with {expert?.name}</h2>
            <p className="text-primary font-medium">
              {format(parseISO(date), 'EEEE, MMMM d, yyyy')} • {timeSlot}
            </p>
          </div>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <div className="inline-block p-4 bg-red-50 rounded-full mb-4">
              <span className="text-red-500 text-2xl">⚠️</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Slot Unavailable</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button 
              onClick={() => navigate(`/experts/${expertId}`)}
              className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium"
            >
              Select Another Time
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Mail size={16} className="text-gray-400" />
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Phone size={16} className="text-gray-400" />
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FileText size={16} className="text-gray-400" />
                Notes for Expert (Optional)
              </label>
              <textarea
                name="notes"
                rows="4"
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none"
                placeholder="What would you like to discuss?"
              ></textarea>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
              >
                {submitting && <Loader2 size={18} className="animate-spin" />}
                Confirm Booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Booking;
