import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContactStore } from '../stores/contactStore';
import { useAuthStore } from '../stores/authStore';
import Button from '../components/Button';
import ContactCardSkeleton from '../components/ContactCardSkeleton';
import { Search, Plus, Star, User, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ContactList() {
  const navigate = useNavigate();
  const { contacts, isLoading, error, pagination, fetchContacts, searchContacts, toggleFavourite, deleteContact, searchQuery, setSearchQuery, clearError } = useContactStore();
  const { user, logout } = useAuthStore();
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    fetchContacts(1, 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      searchContacts(searchInput);
      setSearchQuery(searchInput);
    } else {
      setSearchQuery('');
      fetchContacts(1, 12);
    }
  };

  const handlePageChange = (page) => {
    if (!searchQuery) {
      fetchContacts(page, pagination.limit);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getInitials = (firstName, lastName) => {
    const first = firstName?.charAt(0)?.toUpperCase() || '';
    const last = lastName?.charAt(0)?.toUpperCase() || '';
    return first + last || '?';
  };

  const getDisplayName = (contact) => {
    if (contact.lastName) {
      return `${contact.firstName} ${contact.lastName}`;
    }
    return contact.firstName;
  };

  const handleDelete = async (contactId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this contact?')) {
      const result = await deleteContact(contactId);
      if (!result.success && result.error) {
        alert(`Error: ${result.error}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Contact Manager</h1>
              <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="inline-flex items-center">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={clearError}
              className="text-red-700 hover:text-red-900 ml-4 text-xl leading-none"
            >
              ×
            </button>
          </div>
        )}

        {/* Search and Add Button */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search contacts..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <Button type="submit" variant="primary" className="inline-flex items-center">
              Search
            </Button>
            {searchQuery && (
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  fetchContacts(1, 12);
                }}
                className="inline-flex items-center"
              >
                Clear
              </Button>
            )}
          </form>
          <Button 
            variant="primary" 
            onClick={() => navigate('/contacts/new')}
            className="sm:w-auto w-full inline-flex items-center justify-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Contact
          </Button>
        </div>

        {/* Contacts Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ContactCardSkeleton key={index} />
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-20">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No contacts found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery ? 'Try a different search term' : 'Get started by adding your first contact'}
            </p>
            {!searchQuery && (
              <Button variant="primary" onClick={() => navigate('/contacts/new')} className="inline-flex items-center">
                <Plus className="w-5 h-5 mr-2" />
                Add Contact
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {contacts.map((contact) => (
              <div
                key={contact._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group flex flex-col"
              >
                <div 
                  onClick={() => navigate(`/contacts/${contact._id}`)}
                  className="p-6 flex-1"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold text-lg">
                        {getInitials(contact.firstName, contact.lastName)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{getDisplayName(contact)}</h3>
                        {contact.company && (
                          <p className="text-sm text-gray-600">{contact.company}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavourite(contact._id);
                      }}
                      className={`p-1.5 rounded-full transition-colors ${
                        contact.isFavourite 
                          ? 'text-yellow-500 hover:bg-yellow-50' 
                          : 'text-gray-300 hover:text-yellow-500 hover:bg-gray-50'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${contact.isFavourite ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {contact.phones && contact.phones.length > 0 && (
                    <p className="text-sm text-gray-600 mb-2">
                      {contact.phones.find(p => p.isPrimary)?.phoneNumber || contact.phones[0]?.phoneNumber}
                    </p>
                  )}

                  {contact.emails && contact.emails.length > 0 && (
                    <p className="text-sm text-gray-500 truncate">
                      {contact.emails[0]?.email}
                    </p>
                  )}
                </div>

                <div className="hidden group-hover:flex px-6 pb-6 pt-4 border-t border-gray-100 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/contacts/${contact._id}/edit`);
                    }}
                    className="flex-1 inline-flex items-center justify-center"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={(e) => handleDelete(contact._id, e)}
                    className="flex-1 inline-flex items-center justify-center"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!searchQuery && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {(pagination.currentPage - 1) * pagination.limit + 1} to{' '}
              {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)} of{' '}
              {pagination.totalCount} contacts
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage || isLoading}
                className="inline-flex items-center"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter((page) => {
                    // Show first page, last page, current page, and pages around current
                    return (
                      page === 1 ||
                      page === pagination.totalPages ||
                      (page >= pagination.currentPage - 1 && page <= pagination.currentPage + 1)
                    );
                  })
                  .map((page, index, array) => {
                    // Add ellipsis if there's a gap
                    const prevPage = array[index - 1];
                    const showEllipsisBefore = prevPage && page - prevPage > 1;
                    return (
                      <div key={page} className="flex items-center gap-1">
                        {showEllipsisBefore && <span className="px-2 text-gray-400">...</span>}
                        <Button
                          variant={pagination.currentPage === page ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => handlePageChange(page)}
                          disabled={isLoading}
                          className="min-w-[2.5rem]"
                        >
                          {page}
                        </Button>
                      </div>
                    );
                  })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage || isLoading}
                className="inline-flex items-center"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
