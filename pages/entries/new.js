import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuthStore, useEntriesStore } from '../../lib/store';
import EntryForm from '../../components/EntryForm';
import { toast } from 'react-hot-toast';

export default function NewEntry() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { addEntry } = useEntriesStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  const handleSubmit = async (formData, isAutoSave = false) => {
    try {
      setIsSubmitting(true);
      let imageId = null;

      // Upload image if provided
      if (formData.image) {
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

      // Create entry
      const response = await fetch('/api/entries', {
        method: 'POST',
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
        addEntry(data.entry);
        
        if (!isAutoSave) {
          toast.success('Entry created successfully!');
          router.push('/entries');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create entry');
      }
    } catch (error) {
      console.error('Create entry error:', error);
      if (!isAutoSave) {
        toast.error(error.message || 'Failed to create entry');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/entries');
  };

  return (
    <>
      <Head>
        <title>New Entry - Personal Diary</title>
        <meta name="description" content="Create a new diary entry" />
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
                  New Entry
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Write Your Thoughts
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Capture your day, feelings, and memories. Add an image to make it even more special.
              </p>
            </div>

            <EntryForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isSubmitting}
            />
          </div>
        </main>
      </div>
    </>
  );
} 