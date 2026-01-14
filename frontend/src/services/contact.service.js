import api from '../lib/axios';

export const contactService = {
  getAll: async (page = 1, limit = 12) => {
    const response = await api.get('/contact', { params: { page, limit } });
    return response.data;
  },

  getById: async (contactId) => {
    const response = await api.get(`/contact/${contactId}`);
    return response.data;
  },

  create: async (contact) => {
    const response = await api.post('/contact', { contact });
    return response.data;
  },

  update: async (contactId, contact) => {
    const response = await api.put(`/contact/${contactId}`, { contact });
    return response.data;
  },

  delete: async (contactId) => {
    const response = await api.delete(`/contact/${contactId}`);
    return response.data;
  },

  toggleFavourite: async (contactId) => {
    const response = await api.patch(`/contact/${contactId}/favourite`);
    return response.data;
  },

  search: async (query) => {
    const response = await api.get('/contact/search', { params: { q: query } });
    return response.data;
  },

  addPhone: async (contactId, phones) => {
    const response = await api.post(`/phone/${contactId}`, { phones });
    return response.data;
  },

  updatePhone: async (contactId, phoneId, phoneDetails) => {
    const response = await api.put(`/phone/${contactId}/${phoneId}`, { phoneDetails });
    return response.data;
  },

  addEmail: async (contactId, emails) => {
    const response = await api.post(`/email/${contactId}`, { emails });
    return response.data;
  },

  updateEmail: async (contactId, emailId, emailDetails) => {
    const response = await api.put(`/email/${contactId}/${emailId}`, { emailDetails });
    return response.data;
  },

  addAddress: async (contactId, addresses) => {
    const response = await api.post(`/address/${contactId}`, { addresses });
    return response.data;
  },

  updateAddress: async (contactId, addressId, addressDetails) => {
    const response = await api.put(`/address/${contactId}/${addressId}`, { addressDetails });
    return response.data;
  },
};
