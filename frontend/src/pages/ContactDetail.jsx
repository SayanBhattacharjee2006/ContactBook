import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useContactStore } from '../stores/contactStore';
import Button from '../components/Button';
import ContactDetailSkeleton from '../components/ContactDetailSkeleton';
import { ArrowLeft, Edit, Star, Phone, Mail, MapPin, Trash2, User } from 'lucide-react';

export default function ContactDetail() {
  const { contactId } = useParams();
  const navigate = useNavigate();
  const { currentContact, isLoading, fetchContactById, deleteContact, toggleFavourite } = useContactStore();

  useEffect(() => {
    fetchContactById(contactId);
  }, [contactId, fetchContactById]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      const result = await deleteContact(contactId);
      if (result.success) {
        navigate('/contacts');
      }
    }
  };

  const getInitials = (firstName, lastName) => {
    const first = firstName?.charAt(0)?.toUpperCase() || '';
    const last = lastName?.charAt(0)?.toUpperCase() || '';
    return first + last || '?';
  };

  const getDisplayName = (contact) => {
    if (contact?.lastName) {
      return `${contact.firstName} ${contact.lastName}`;
    }
    return contact?.firstName || '';
  };

  if (isLoading) {
    return <ContactDetailSkeleton />;
  }

  if (!currentContact) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Contact not found</h3>
          <Button variant="primary" onClick={() => navigate('/contacts')}>
            Back to Contacts
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="secondary"
          onClick={() => navigate('/contacts')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 pb-8 border-b">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-3xl">
                {getInitials(currentContact.firstName, currentContact.lastName)}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {getDisplayName(currentContact)}
                  </h1>
                  <button
                    onClick={() => toggleFavourite(currentContact._id)}
                    className={`p-2 rounded-full transition-colors ${
                      currentContact.isFavourite 
                        ? 'text-yellow-500 hover:bg-yellow-50' 
                        : 'text-gray-300 hover:text-yellow-500 hover:bg-gray-50'
                    }`}
                  >
                    <Star className={`w-6 h-6 ${currentContact.isFavourite ? 'fill-current' : ''}`} />
                  </button>
                </div>
                {currentContact.company && (
                  <p className="text-lg text-gray-600">{currentContact.company}</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="primary"
                onClick={() => navigate(`/contacts/${contactId}/edit`)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Phones */}
            {currentContact.phones && currentContact.phones.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary-600" />
                  Phone Numbers
                </h2>
                <div className="grid gap-3">
                  {currentContact.phones.map((phone) => (
                    <div
                      key={phone._id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{phone.phoneNumber}</p>
                        <p className="text-sm text-gray-600 capitalize">{phone.phoneType}</p>
                      </div>
                      {phone.isPrimary && (
                        <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Emails */}
            {currentContact.emails && currentContact.emails.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary-600" />
                  Email Addresses
                </h2>
                <div className="grid gap-3">
                  {currentContact.emails.map((email) => (
                    <div
                      key={email._id}
                      className="p-4 bg-gray-50 rounded-lg"
                    >
                      <p className="font-medium text-gray-900">{email.email}</p>
                      <p className="text-sm text-gray-600 capitalize">{email.emailType}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Addresses */}
            {currentContact.addresses && currentContact.addresses.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-600" />
                  Addresses
                </h2>
                <div className="grid gap-3">
                  {currentContact.addresses.map((address) => (
                    <div
                      key={address._id}
                      className="p-4 bg-gray-50 rounded-lg"
                    >
                      <p className="text-gray-900">
                        {[address.street, address.city, address.state, address.country, address.postalCode]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                      {address.landmark && (
                        <p className="text-sm text-gray-600 mt-1">Near {address.landmark}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {currentContact.notes && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700 whitespace-pre-wrap">{currentContact.notes}</p>
                </div>
              </div>
            )}

            {/* Birthday */}
            {currentContact.birthday && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Birthday</h2>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-gray-700">
                    {new Date(currentContact.birthday).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
