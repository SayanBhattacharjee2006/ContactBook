import { create } from 'zustand';
import { contactService } from '../services/contact.service';

// Helper function to extract error message from backend response
const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const useContactStore = create((set, get) => ({
  contacts: [],
  currentContact: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 12,
    hasNextPage: false,
    hasPrevPage: false,
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  fetchContacts: async (page = 1, limit = 12) => {
    set({ isLoading: true, error: null });
    try {
      const data = await contactService.getAll(page, limit);
      set({ 
        contacts: data.data.contacts || [], 
        pagination: data.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalCount: 0,
          limit: 12,
          hasNextPage: false,
          hasPrevPage: false,
        },
        isLoading: false 
      });
    } catch (error) {
      set({ 
        error: getErrorMessage(error), 
        isLoading: false 
      });
    }
  },

  fetchContactById: async (contactId) => {
    set({ isLoading: true, error: null });
    try {
      const data = await contactService.getById(contactId);
      set({ 
        currentContact: data.data.contact, 
        isLoading: false 
      });
    } catch (error) {
      set({ 
        error: getErrorMessage(error), 
        isLoading: false 
      });
    }
  },

  createContact: async (contact) => {
    set({ isLoading: true, error: null });
    try {
      const data = await contactService.create(contact);
      const newContact = data.data.contact;
      set((state) => ({
        contacts: [newContact, ...state.contacts],
        isLoading: false
      }));
      return { success: true, contact: newContact };
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      set({ error: errorMsg, isLoading: false });
      return { success: false, error: errorMsg };
    }
  },

  updateContact: async (contactId, contact) => {
    set({ isLoading: true, error: null });
    try {
      const data = await contactService.update(contactId, contact);
      const updatedContact = data.data.contact;
      set((state) => ({
        contacts: state.contacts.map(c => 
          c._id === contactId ? updatedContact : c
        ),
        currentContact: state.currentContact?._id === contactId 
          ? updatedContact 
          : state.currentContact,
        isLoading: false
      }));
      return { success: true, contact: updatedContact };
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      set({ error: errorMsg, isLoading: false });
      return { success: false, error: errorMsg };
    }
  },

  deleteContact: async (contactId) => {
    set({ isLoading: true, error: null });
    try {
      await contactService.delete(contactId);
      const state = get();
      const newContacts = state.contacts.filter(c => c._id !== contactId);
      set({
        contacts: newContacts,
        currentContact: state.currentContact?._id === contactId 
          ? null 
          : state.currentContact,
        isLoading: false
      });
      // Refresh current page if it becomes empty
      if (newContacts.length === 0 && state.pagination.currentPage > 1) {
        get().fetchContacts(state.pagination.currentPage - 1, state.pagination.limit);
      }
      return { success: true };
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      set({ error: errorMsg, isLoading: false });
      return { success: false, error: errorMsg };
    }
  },

  toggleFavourite: async (contactId) => {
    try {
      const data = await contactService.toggleFavourite(contactId);
      const updatedContact = data.data.contact;
      set((state) => ({
        contacts: state.contacts.map(c => 
          c._id === contactId ? { ...c, isFavourite: updatedContact.isFavourite } : c
        ),
        currentContact: state.currentContact?._id === contactId 
          ? { ...state.currentContact, isFavourite: updatedContact.isFavourite }
          : state.currentContact,
      }));
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      set({ error: errorMsg });
      console.error('Failed to toggle favourite:', error);
    }
  },

  searchContacts: async (query) => {
    if (!query.trim()) {
      get().fetchContacts();
      return;
    }
    set({ isLoading: true, error: null, searchQuery: query });
    try {
      const data = await contactService.search(query);
      set({ 
        contacts: data.data.contacts || [], 
        isLoading: false 
      });
    } catch (error) {
      set({ 
        error: getErrorMessage(error), 
        isLoading: false 
      });
    }
  },

  clearCurrentContact: () => set({ currentContact: null }),
  clearError: () => set({ error: null }),
}));
