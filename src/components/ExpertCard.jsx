import { Link } from 'react-router-dom';
import { Star, Briefcase, ChevronRight } from 'lucide-react';

const ExpertCard = ({ expert }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full group">
      <div className="relative h-48 overflow-hidden bg-gray-200">
        <img 
          src={expert.image} 
          alt={expert.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="text-amber-400 fill-amber-400" size={14} />
          <span className="text-sm font-semibold">{expert.rating}</span>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="font-bold text-lg text-gray-900 leading-tight">{expert.name}</h3>
            <span className="inline-block px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full mt-1">
              {expert.category}
            </span>
          </div>
        </div>
        
        <p className="text-gray-600 text-sm line-clamp-2 mt-2 flex-grow">
          {expert.bio}
        </p>
        
        <div className="mt-4 flex items-center gap-2 text-gray-500 text-sm mb-5">
          <Briefcase size={16} />
          <span>{expert.experience} years experience</span>
        </div>
        
        <Link 
          to={`/experts/${expert._id}`}
          className="mt-auto w-full flex items-center justify-center gap-1 py-2.5 bg-gray-50 hover:bg-primary hover:text-white text-gray-700 font-medium rounded-xl transition-colors"
        >
          View Details
          <ChevronRight size={18} />
        </Link>
      </div>
    </div>
  );
};

export default ExpertCard;
