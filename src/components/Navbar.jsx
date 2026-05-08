import { Link } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <CalendarDays size={24} />
            </div>
            <span className="text-xl font-bold text-gray-900">ExpertBook</span>
          </Link>
          <div className="flex space-x-4">
            <Link 
              to="/" 
              className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-primary hover:bg-gray-50 transition-colors"
            >
              <Users size={18} />
              Experts
            </Link>
            <Link 
              to="/my-bookings" 
              className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-primary hover:bg-gray-50 transition-colors"
            >
              <CalendarDays size={18} />
              My Bookings
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
