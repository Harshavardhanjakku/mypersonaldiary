import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Emotion tags configuration
export const EMOTION_TAGS = {
  happy: {
    label: 'Happy',
    color: 'emotion-happy',
    bgColor: 'bg-emotion-happy',
    textColor: 'text-yellow-900',
  },
  emotional: {
    label: 'Emotional',
    color: 'emotion-emotional',
    bgColor: 'bg-emotion-emotional',
    textColor: 'text-red-900',
  },
  calm: {
    label: 'Calm',
    color: 'emotion-calm',
    bgColor: 'bg-emotion-calm',
    textColor: 'text-blue-900',
  },
  motivational: {
    label: 'Motivational',
    color: 'emotion-motivational',
    bgColor: 'bg-emotion-motivational',
    textColor: 'text-green-900',
  },
};

// Auth store
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      setLoading: (isLoading) => set({ isLoading }),
      
      login: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true,
        isLoading: false 
      }),
      
      logout: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        isLoading: false 
      }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

// Diary entries store
export const useEntriesStore = create(
  persist(
    (set, get) => ({
      entries: [],
      currentEntry: null,
      isLoading: false,
      searchQuery: '',
      selectedTag: '',
      currentPage: 1,
      totalPages: 1,

      setEntries: (entries) => set({ entries }),
      setCurrentEntry: (entry) => set({ currentEntry: entry }),
      setLoading: (isLoading) => set({ isLoading }),
      setSearchQuery: (searchQuery) => set({ searchQuery, currentPage: 1 }),
      setSelectedTag: (selectedTag) => set({ selectedTag, currentPage: 1 }),
      setPagination: (currentPage, totalPages) => set({ currentPage, totalPages }),

      addEntry: (entry) => set((state) => ({
        entries: [entry, ...state.entries]
      })),

      updateEntry: (id, updates) => set((state) => ({
        entries: state.entries.map(entry => 
          entry._id === id ? { ...entry, ...updates } : entry
        ),
        currentEntry: state.currentEntry?._id === id 
          ? { ...state.currentEntry, ...updates } 
          : state.currentEntry
      })),

      deleteEntry: (id) => set((state) => ({
        entries: state.entries.filter(entry => entry._id !== id),
        currentEntry: state.currentEntry?._id === id ? null : state.currentEntry
      })),

      clearEntries: () => set({ 
        entries: [], 
        currentEntry: null,
        searchQuery: '',
        selectedTag: '',
        currentPage: 1,
        totalPages: 1
      }),

      // Filter entries based on search and tag
      getFilteredEntries: () => {
        const { entries, searchQuery, selectedTag } = get();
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

        return filtered;
      },
    }),
    {
      name: 'entries-storage',
      partialize: (state) => ({ 
        entries: state.entries,
        currentEntry: state.currentEntry,
        searchQuery: state.searchQuery,
        selectedTag: state.selectedTag,
        currentPage: state.currentPage,
        totalPages: state.totalPages
      }),
    }
  )
);

// UI store for global UI state
export const useUIStore = create((set, get) => ({
  sidebarOpen: false,
  theme: 'light',
  notifications: [],

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ 
    theme: state.theme === 'light' ? 'dark' : 'light' 
  })),

  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, { 
      id: Date.now(), 
      timestamp: new Date(),
      ...notification 
    }]
  })),

  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),

  clearNotifications: () => set({ notifications: [] }),
})); 