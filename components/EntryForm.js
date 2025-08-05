import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import ImageUploader from './ImageUploader';
import { EMOTION_TAGS } from '../lib/store';

const EntryForm = ({ 
  entry = null, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tag: 'happy',
    image: null,
  });
  const [lastSaved, setLastSaved] = useState(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);

  useEffect(() => {
    if (entry) {
      setFormData({
        title: entry.title || '',
        description: entry.description || '',
        tag: entry.tag || 'happy',
        image: entry.image || null,
      });
    }
  }, [entry]);

  // Autosave functionality
  const autoSave = useCallback(async () => {
    if (!formData.title.trim() || !formData.description.trim()) return;
    
    try {
      setIsAutoSaving(true);
      await onSubmit(formData, true); // true indicates autosave
      setLastSaved(new Date());
    } catch (error) {
      console.error('Autosave failed:', error);
    } finally {
      setIsAutoSaving(false);
    }
  }, [formData, onSubmit]);

  // Autosave every 30 seconds when user is typing
  useEffect(() => {
    if (!formData.title.trim() || !formData.description.trim()) return;
    
    const interval = setInterval(autoSave, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [autoSave, formData.title, formData.description]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageSelect = (file) => {
    setFormData(prev => ({
      ...prev,
      image: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    try {
      await onSubmit(formData, false); // false indicates manual save
      setLastSaved(new Date());
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('Error saving entry. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Autosave indicator */}
      {isAutoSaving && (
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span>Auto-saving...</span>
        </div>
      )}
      {lastSaved && !isAutoSaving && (
        <div className="text-sm text-green-600 dark:text-green-400">
          Last saved: {format(lastSaved, 'h:mm:ss a')}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          className="input-field"
          placeholder="Enter your diary entry title..."
          required
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={6}
          className="textarea-field"
          placeholder="Write about your day, thoughts, or feelings..."
          required
        />
      </div>

      {/* Emotion Tag */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          How are you feeling? *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(EMOTION_TAGS).map(([key, tag]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, tag: key }))}
              className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                formData.tag === key
                  ? `border-${tag.color} bg-${tag.color} text-white`
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
            >
              <div className="flex flex-col items-center space-y-1">
                <div className={`w-4 h-4 rounded-full bg-${tag.color}`}></div>
                <span className="text-sm font-medium">{tag.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Add an Image (Optional)
        </label>
        <ImageUploader
          onImageSelect={handleImageSelect}
          currentImage={entry?.imageUrl}
          className="max-w-md"
        />
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving...</span>
            </div>
          ) : (
            entry ? 'Update Entry' : 'Create Entry'
          )}
        </button>
      </div>
    </form>
  );
};

export default EntryForm; 