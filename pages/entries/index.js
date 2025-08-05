import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuthStore, useEntriesStore, EMOTION_TAGS } from '../../lib/store';
import Flashcard from '../../components/Flashcard';
import { toast } from 'react-hot-toast';

export default function EntriesList() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const {
    entries,
    setEntries,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    isLoading,
    setLoading,
    deleteEntry
  } = useEntriesStore();

  const [filteredEntries, setFilteredEntries] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState('flashcard'); // 'flashcard' or 'list'

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchEntries();
  }, [isAuthenticated, router]);

  useEffect(() => {
    let filtered = entries;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(entry =>
        entry.title.toLowerCase().includes(query) ||
        entry.description.toLowerCase().includes(query) ||
        entry.tag.toLowerCase().includes(query)
      );
    }
    if (selectedTag) {
      filtered = filtered.filter(entry => entry.tag === selectedTag);
    }
    setFilteredEntries(filtered);
  }, [entries, searchQuery, selectedTag]);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/entries?limit=100');
      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries);
      } else {
        toast.error('Failed to fetch entries');
      }
    } catch (error) {
      toast.error('Failed to fetch entries');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      await fetchEntries();
      return;
    }
    try {
      setIsSearching(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&tag=${selectedTag}`);
      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries);
      } else {
        toast.error('Search failed');
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleTagFilter = async (tag) => {
    const newTag = selectedTag === tag ? '' : tag;
    setSelectedTag(newTag);
    if (!searchQuery.trim() && !newTag) {
      await fetchEntries();
      return;
    }
    try {
      setIsSearching(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&tag=${newTag}`);
      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries);
      } else {
        toast.error('Filter failed');
      }
    } catch (error) {
      toast.error('Filter failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleEdit = (entry) => {
    router.push(`/entries/${entry._id}/edit`);
  };

  const handleDelete = async (entryId) => {
    try {
      const response = await fetch(`/api/entries/${entryId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        deleteEntry(entryId);
        toast.success('Entry deleted successfully');
      } else {
        toast.error('Failed to delete entry');
      }
    } catch (error) {
      toast.error('Failed to delete entry');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag('');
    fetchEntries();
  };

  return (
    <>
      <Head>
        <title>My Entries - Personal Diary</title>
        <meta name="description" content="View your diary entries" />
      </Head>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Entries</h1>
            <Link href="/entries/new" className="btn-primary flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Entry
            </Link>
          </div>
          <div className="mb-6 flex gap-4 items-center">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries..."
                className="input-field flex-1"
              />
              <button type="submit" disabled={isSearching} className="btn-primary px-6">
                {isSearching ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Search
                  </div>
                ) : (
                  'Search'
                )}
              </button>
            </form>
            <button
              className={`btn-secondary ${viewMode === 'flashcard' ? 'font-bold underline' : ''}`}
              onClick={() => setViewMode('flashcard')}
            >
              Flashcard View
            </button>
            <button
              className={`btn-secondary ${viewMode === 'list' ? 'font-bold underline' : ''}`}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by emotion:</span>
            {Object.entries(EMOTION_TAGS).map(([key, tag]) => (
              <button
                key={key}
                onClick={() => handleTagFilter(key)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedTag === key
                    ? `${tag.bgColor} text-white`
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {tag.label}
              </button>
            ))}
            {(searchQuery || selectedTag) && (
              <button
                onClick={clearFilters}
                className="px-3 py-1 rounded-full text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
          {(searchQuery || selectedTag) && (
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {filteredEntries.length} entry{filteredEntries.length !== 1 ? 'ies' : 'y'} found
              {searchQuery && ` for "${searchQuery}"`}
              {selectedTag && ` with ${EMOTION_TAGS[selectedTag].label} tag`}
            </div>
          )}
          {viewMode === 'flashcard' ? (
            <div className="mb-8">
              <Flashcard
                entries={filteredEntries}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isLoading={isLoading}
              />
            </div>
          ) : (
            <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredEntries.length > 0 ? filteredEntries.map(entry => (
                <div key={entry._id} className="card p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 text-lg mb-2">{entry.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{entry.description}</p>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`emotion-tag ${entry.tag}`}>{EMOTION_TAGS[entry.tag]?.label || entry.tag}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{entry.createdAt && new Date(entry.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Link href={`/entries/${entry._id}`} className="btn-secondary text-xs">View</Link>
                    <button onClick={() => handleEdit(entry)} className="btn-secondary text-xs">Edit</button>
                    <button onClick={() => handleDelete(entry._id)} className="btn-danger text-xs">Delete</button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 col-span-2">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-500 dark:text-gray-400">No entries yet</p>
                  <Link href="/entries/new" className="btn-primary mt-4 inline-block">Create Your First Entry</Link>
                </div>
              )}
            </div>
          )}
          <div className="text-center text-xs text-gray-500 dark:text-gray-400">
            Use arrow keys or swipe to navigate between entries in flashcard mode
          </div>
        </main>
      </div>
    </>
  );
} 