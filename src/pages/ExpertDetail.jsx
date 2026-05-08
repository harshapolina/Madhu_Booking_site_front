import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useSocket } from '../context/SocketContext';
import { format, parseISO } from 'date-fns';
import { Star, Briefcase, Calendar as CalendarIcon, Clock, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ExpertDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');

  useEffect(() => {
    const fetchExpert = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/experts/${id}`);
        setExpert(data);
        if (data.availableSlots && data.availableSlots.length > 0) {
          setSelectedDate(data.availableSlots[0].date);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch expert details');
      } finally {
        setLoading(false);
      }
    };

    fetchExpert();
  }, [id]);

  useEffect(() => {
    if (!socket) return;

    const handleSlotBooked = (data) => {
      if (data.expertId === id) {
        setExpert((prevExpert) => {
          if (!prevExpert) return prevExpert;
          
          const newSlots = prevExpert.availableSlots.map(dateObj => {
            if (dateObj.date === data.date) {
              return {
                ...dateObj,
                slots: dateObj.slots.filter(s => s !== data.timeSlot)
              };
            }
            return dateObj;
          });
          
          return {
            ...prevExpert,
            availableSlots: newSlots
          };
        });

        // If the current selected slot was booked by someone else
        if (selectedDate === data.date && selectedSlot === data.timeSlot) {
          setSelectedSlot('');
          toast.error('The slot you selected was just booked by someone else!');
        }
      }
    };

    socket.on('slotBooked', handleSlotBooked);

    return () => {
      socket.off('slotBooked', handleSlotBooked);
    };
  }, [socket, id, selectedDate, selectedSlot]);

  const handleBookNow = () => {
    if (!selectedDate || !selectedSlot) {
      toast.error('Please select a date and time slot');
      return;
    }
    navigate(`/book/${id}?date=${selectedDate}&slot=${selectedSlot}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-96">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">Loading expert profile...</p>
      </div>
    );
  }

  if (error || !expert) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center max-w-lg mx-auto mt-10">
        <h3 className="text-lg font-medium text-red-800 mb-2">Error loading profile</h3>
        <p className="text-red-600 mb-4">{error || 'Expert not found'}</p>
        <button 
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const currentDaySlots = expert.availableSlots.find(d => d.date === selectedDate)?.slots || [];

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <button 
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors font-medium text-sm"
      >
        <ArrowLeft size={16} />
        Back to Experts
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="md:flex">
          <div className="md:w-1/3 relative h-64 md:h-auto bg-gray-200">
            <img 
              src={expert.image} 
              alt={expert.name} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:w-2/3 p-6 md:p-8 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{expert.name}</h1>
                <span className="inline-block px-3 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full">
                  {expert.category}
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full border border-amber-100">
                <Star className="fill-amber-400 text-amber-400" size={16} />
                <span className="font-bold">{expert.rating}</span>
              </div>
            </div>
            
            <p className="text-gray-600 text-lg leading-relaxed mb-6 flex-grow">
              {expert.bio}
            </p>
            
            <div className="flex items-center gap-2 text-gray-500 font-medium bg-gray-50 self-start px-4 py-2 rounded-xl">
              <Briefcase size={18} className="text-gray-400" />
              <span>{expert.experience} years of professional experience</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <CalendarIcon className="text-primary" />
          Book a Session
        </h2>

        {expert.availableSlots && expert.availableSlots.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Select Date
              </h3>
              <div className="flex flex-col gap-2">
                {expert.availableSlots.map((dateObj) => (
                  <button
                    key={dateObj.date}
                    onClick={() => {
                      setSelectedDate(dateObj.date);
                      setSelectedSlot('');
                    }}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                      selectedDate === dateObj.date 
                        ? 'border-primary bg-primary/5 text-primary' 
                        : 'border-gray-100 hover:border-gray-200 text-gray-700 bg-white'
                    }`}
                  >
                    <span className="font-medium text-lg">
                      {format(parseISO(dateObj.date), 'EEEE, MMM d')}
                    </span>
                    <span className="text-sm bg-white rounded-full px-2.5 py-1 shadow-sm border border-gray-100 font-medium">
                      {dateObj.slots.length} slots
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Clock size={16} />
                Available Times
              </h3>
              
              {currentDaySlots.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {currentDaySlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-3 px-4 rounded-xl font-medium text-center transition-all border-2 ${
                        selectedSlot === slot 
                          ? 'bg-primary border-primary text-white shadow-md' 
                          : 'bg-white border-gray-100 text-gray-700 hover:border-primary/30 hover:bg-primary/5'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-gray-50 rounded-xl text-center border border-gray-100">
                  <p className="text-gray-500">No available slots for this date.</p>
                </div>
              )}

              <div className="mt-8">
                <button
                  onClick={handleBookNow}
                  disabled={!selectedSlot}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-sm ${
                    selectedSlot 
                      ? 'bg-primary hover:bg-primary-dark text-white hover:shadow-md' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Continue to Booking
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 bg-gray-50 rounded-xl text-center border border-gray-100">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No availability</h3>
            <p className="text-gray-500">This expert currently has no available time slots.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpertDetail;
