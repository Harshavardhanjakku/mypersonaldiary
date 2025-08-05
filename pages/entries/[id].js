import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { format } from 'date-fns';
import { useAuthStore, useEntriesStore, EMOTION_TAGS } from '../../lib/store';
import EntryForm from '../../components/EntryForm';
import { toast } from 'react-hot-toast';

export default function EntryDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated } = useAuthStore();
  const { updateEntry, deleteEntry } = useEntriesStore();
  
  const [entry, setEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (id) {
      fetchEntry();
    }
  }, [isAuthenticated, id, router]);

  const fetchEntry = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/entries/${id}`);
      
      if (response.ok) {
        const data = await response.json();
        setEntry(data.entry);
      } else if (response.status === 404) {
        toast.error('Entry not found');
        router.push('/entries');
      } else {
        toast.error('Failed to fetch entry');
      }
    } catch (error) {
      console.error('Fetch entry error:', error);
      toast.error('Failed to fetch entry');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSubmit = async (formData, isAutoSave = false) => {
    try {
      setIsSubmitting(true);
      let imageId = entry?.imageId || null;

      // Upload new image if provided
      if (formData.image && formData.image !== entry?.image) {
        const formDataUpload = new FormData();
        formDataUpload.append('image', formData.image);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formDataUpload,
        });

        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          imageId = uploadData.fileId;
        } else {
          throw new Error('Image upload failed');
        }
      }

      // Update entry
      const response = await fetch(`/api/entries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          tag: formData.tag,
          imageId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setEntry(data.entry);
        updateEntry(id, data.entry);
        
        if (!isAutoSave) {
          setIsEditing(false);
          toast.success('Entry updated successfully!');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update entry');
      }
    } catch (error) {
      console.error('Update entry error:', error);
      if (!isAutoSave) {
        toast.error(error.message || 'Failed to update entry');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/entries/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        deleteEntry(id);
        toast.success('Entry deleted successfully');
        router.push('/entries');
      } else {
        toast.error('Failed to delete entry');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete entry');
    }
  };

  const getEmotionTag = (tag) => {
    return EMOTION_TAGS[tag] || EMOTION_TAGS.happy;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Entry not found
          </h2>
          <Link href="/entries" className="btn-primary">
            Back to Entries
          </Link>
        </div>
      </div>
    );
  }

  const emotionTag = getEmotionTag(entry.tag);

  return (
    <>
      <Head>
        <title>{entry.title} - Personal Diary</title>
        <meta name="description" content={entry.description.substring(0, 160)} />
      </Head>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <Link href="/entries" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </Link>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {isEditing ? 'Edit Entry' : entry.title}
                </h1>
              </div>
              {!isEditing && (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleEdit}
                    className="btn-secondary"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="btn-danger"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {isEditing ? (
            <div className="card p-6 md:p-8">
              <EntryForm
                entry={entry}
                onSubmit={handleSubmit}
                onCancel={handleCancelEdit}
                isLoading={isSubmitting}
              />
            </div>
          ) : (
            <div className="card p-6 md:p-8">
              {/* Entry Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`emotion-tag ${entry.tag}`}>
                      {emotionTag.label}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(entry.createdAt), 'MMMM dd, yyyy')}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {format(new Date(entry.createdAt), 'h:mm a')}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  {entry.title}
                </h1>
              </div>

              {/* Entry Content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="prose prose-lg dark:prose-invert max-w-none">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {entry.description}
                    </p>
                  </div>
                </div>

                {/* Image */}
                {entry.imageUrl && (
                  <div className="lg:col-span-1">
                    <div className="sticky top-8">
                      <div className="relative rounded-lg overflow-hidden shadow-lg">
                        <img
                          src={entry.imageUrl}
                          alt={entry.title}
                          className="w-full h-auto object-cover"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Entry Footer */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <span>
                    Last updated: {format(new Date(entry.updatedAt), 'MMM dd, yyyy at h:mm a')}
                  </span>
                  <span>
                    Entry ID: {entry._id}
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
} 