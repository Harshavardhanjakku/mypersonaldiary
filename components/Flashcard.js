import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Keyboard } from 'swiper/modules';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { EMOTION_TAGS } from '../lib/store';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Flashcard = ({ entries = [], onEdit, onDelete, isLoading = false }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleEdit = (entry) => {
    onEdit(entry);
  };

  const handleDelete = async (entry) => {
    if (window.confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
      try {
        await onDelete(entry._id);
        toast.success('Entry deleted successfully');
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Error deleting entry');
      }
    }
  };

  const getEmotionTag = (tag) => {
    return EMOTION_TAGS[tag] || EMOTION_TAGS.happy;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <svg
          className="w-16 h-16 text-gray-400 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          No entries yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Start writing your first diary entry to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Swiper
        modules={[Navigation, Pagination, Keyboard]}
        spaceBetween={30}
        slidesPerView={1}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        keyboard={{
          enabled: true,
          onlyInViewport: false,
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
        className="flashcard-swiper"
      >
        {entries.map((entry, index) => {
          const emotionTag = getEmotionTag(entry.tag);
          
          return (
            <SwiperSlide key={entry._id || index}>
              <div className={`flashcard card p-6 h-96 md:h-[500px] relative overflow-hidden`}>
                {/* Background color based on emotion */}
                <div 
                  className={`absolute inset-0 opacity-5 ${emotionTag.bgColor}`}
                  style={{ zIndex: 0 }}
                ></div>
                
                <div className="relative z-10 h-full flex flex-col">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        {entry.title}
                      </h2>
                      <div className="flex items-center space-x-3">
                        <span className={`emotion-tag ${entry.tag}`}>
                          {emotionTag.label}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {format(new Date(entry.createdAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                        title="Edit entry"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(entry)}
                        className="p-2 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                        title="Delete entry"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col md:flex-row gap-6">
                    {/* Description */}
                    <div className="flex-1">
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {entry.description}
                      </p>
                    </div>

                    {/* Image */}
                    {entry.imageUrl && (
                      <div className="md:w-1/3 flex-shrink-0">
                        <div className="relative h-48 md:h-full rounded-lg overflow-hidden">
                          <img
                            src={entry.imageUrl}
                            alt={entry.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                      <span>
                        Entry #{index + 1} of {entries.length}
                      </span>
                      <span>
                        {format(new Date(entry.createdAt), 'h:mm a')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Custom navigation buttons */}
      <div className="flex justify-center mt-6 space-x-4">
        <button className="swiper-button-prev bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button className="swiper-button-next bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Pagination info */}
      <div className="text-center mt-4 text-sm text-gray-500 dark:text-gray-400">
        {activeIndex + 1} of {entries.length} entries
      </div>
    </div>
  );
};

export default Flashcard; 