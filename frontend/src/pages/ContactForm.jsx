import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useContactStore } from '../stores/contactStore';
import { contactService } from '../services/contact.service';
import Button from '../components/Button';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Spinner from '../components/Spinner';
import { ArrowLeft, Save, Plus, Trash2, Phone, Mail, MapPin, Edit2, X } from 'lucide-react';

export default function ContactForm() {
  const { contactId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!contactId;
  const { currentContact, fetchContactById, createContact, updateContact, isLoading } = useContactStore();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    company: '',
    notes: '',
    birthday: '',
  });

  const [phones, setPhones] = useState([{ phoneNumber: '', phoneType: 'personal', isPrimary: false }]);
  const [emails, setEmails] = useState([{ email: '', emailType: 'personal' }]);
  const [addresses, setAddresses] = useState([{ street: '', city: '', state: '', country: '', postalCode: '', landmark: '' }]);
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchContactById(contactId);
    }
  }, [contactId, isEdit, fetchContactById]);

  useEffect(() => {
    if (currentContact && isEdit) {
      setFormData({
        firstName: currentContact.firstName || '',
        lastName: currentContact.lastName || '',
        company: currentContact.company || '',
        notes: currentContact.notes || '',
        birthday: currentContact.birthday 
          ? new Date(currentContact.birthday).toISOString().split('T')[0]
          : '',
      });
      
      // Set phones, emails, addresses from current contact
      if (currentContact.phones && currentContact.phones.length > 0) {
        setPhones(currentContact.phones.map(p => ({
          _id: p._id,
          phoneNumber: p.phoneNumber || '',
          phoneType: p.phoneType || 'personal',
          isPrimary: p.isPrimary || false
        })));
      }
      
      if (currentContact.emails && currentContact.emails.length > 0) {
        setEmails(currentContact.emails.map(e => ({
          _id: e._id,
          email: e.email || '',
          emailType: e.emailType || 'personal'
        })));
      }
      
      if (currentContact.addresses && currentContact.addresses.length > 0) {
        setAddresses(currentContact.addresses.map(a => ({
          _id: a._id,
          street: a.street || '',
          city: a.city || '',
          state: a.state || '',
          country: a.country || '',
          postalCode: a.postalCode || '',
          landmark: a.landmark || ''
        })));
      }
    }
  }, [currentContact, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (index, field, value) => {
    const updated = [...phones];
    if (field === 'isPrimary') {
      // If setting as primary, unset all others
      updated.forEach((p, i) => {
        p.isPrimary = i === index ? value : false;
      });
    } else {
      updated[index][field] = value;
    }
    setPhones(updated);
  };

  const addPhone = () => {
    setPhones([...phones, { phoneNumber: '', phoneType: 'personal', isPrimary: false }]);
  };

  const removePhone = (index) => {
    setPhones(phones.filter((_, i) => i !== index));
  };

  const handleEmailChange = (index, field, value) => {
    const updated = [...emails];
    updated[index][field] = value;
    setEmails(updated);
  };

  const addEmail = () => {
    setEmails([...emails, { email: '', emailType: 'personal' }]);
  };

  const removeEmail = (index) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const handleAddressChange = (index, field, value) => {
    const updated = [...addresses];
    updated[index][field] = value;
    setAddresses(updated);
  };

  const addAddress = () => {
    setAddresses([...addresses, { street: '', city: '', state: '', country: '', postalCode: '', landmark: '' }]);
  };

  const removeAddress = (index) => {
    setAddresses(addresses.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.firstName.trim()) {
      setError('First name is required');
      setIsSubmitting(false);
      return;
    }

    try {
      const contactData = {
        ...formData,
        birthday: formData.birthday || null,
      };

      let result;
      let contactIdToUse = contactId;

      if (isEdit) {
        result = await updateContact(contactId, contactData);
      } else {
        result = await createContact(contactData);
        contactIdToUse = result.contact._id;
      }

      if (!result.success) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      // Add phones
      const validPhones = phones.filter(p => p.phoneNumber.trim());
      if (validPhones.length > 0) {
        const phonesToAdd = validPhones.map(p => ({
          phoneNumber: p.phoneNumber.replace(/\D/g, ''),
          phoneType: p.phoneType,
          isPrimary: p.isPrimary
        }));
        try {
          await contactService.addPhone(contactIdToUse, phonesToAdd);
        } catch (err) {
          console.error('Error adding phones:', err);
        }
      }

      // Add emails
      const validEmails = emails.filter(e => e.email.trim());
      if (validEmails.length > 0) {
        const emailsToAdd = validEmails.map(e => ({
          email: e.email.trim(),
          emailType: e.emailType
        }));
        try {
          await contactService.addEmail(contactIdToUse, emailsToAdd);
        } catch (err) {
          console.error('Error adding emails:', err);
        }
      }

      // Add addresses
      const validAddresses = addresses.filter(a => 
        a.street.trim() || a.city.trim() || a.state.trim() || a.country.trim()
      );
      if (validAddresses.length > 0) {
        const addressesToAdd = validAddresses.map(a => ({
          street: a.street.trim(),
          city: a.city.trim(),
          state: a.state.trim(),
          country: a.country.trim(),
          postalCode: a.postalCode.trim(),
          landmark: a.landmark.trim()
        }));
        try {
          await contactService.addAddress(contactIdToUse, addressesToAdd);
        } catch (err) {
          console.error('Error adding addresses:', err);
        }
      }

      navigate(`/contacts/${contactIdToUse}`);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="secondary"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {isEdit ? 'Edit Contact' : 'Add New Contact'}
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  required
                  disabled={isSubmitting || isLoading}
                />

                <Input
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  disabled={isSubmitting || isLoading}
                />
              </div>

              <Input
                label="Company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Company name"
                disabled={isSubmitting || isLoading}
              />

              <Input
                label="Birthday"
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleChange}
                disabled={isSubmitting || isLoading}
              />

              <Textarea
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes about this contact..."
                rows={4}
                disabled={isSubmitting || isLoading}
              />
            </div>

            {/* Phone Numbers */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary-600" />
                  Phone Numbers
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addPhone}
                  disabled={isSubmitting || isLoading}
                  className="inline-flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Phone
                </Button>
              </div>
              {phones.map((phone, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start p-4 bg-gray-50 rounded-lg relative">
                  <div className="sm:col-span-4">
                    <Input
                      label={index === 0 ? 'Phone Number' : ''}
                      value={phone.phoneNumber}
                      onChange={(e) => handlePhoneChange(index, 'phoneNumber', e.target.value)}
                      placeholder="1234567890"
                      disabled={isSubmitting || isLoading}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {index === 0 ? 'Type' : ''}
                    </label>
                    <select
                      value={phone.phoneType}
                      onChange={(e) => handlePhoneChange(index, 'phoneType', e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      disabled={isSubmitting || isLoading}
                    >
                      <option value="personal">Personal</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3 flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer h-[42px]">
                      <input
                        type="checkbox"
                        checked={phone.isPrimary}
                        onChange={(e) => handlePhoneChange(index, 'isPrimary', e.target.checked)}
                        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        disabled={isSubmitting || isLoading}
                      />
                      <span className="text-sm text-gray-700">Primary</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2 flex items-end justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => removePhone(index)}
                      disabled={isSubmitting || isLoading || phones.length === 1}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Email Addresses */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary-600" />
                  Email Addresses
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEmail}
                  disabled={isSubmitting || isLoading}
                  className="inline-flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Email
                </Button>
              </div>
              {emails.map((email, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start p-4 bg-gray-50 rounded-lg relative">
                  <div className="sm:col-span-8">
                    <Input
                      label={index === 0 ? 'Email Address' : ''}
                      type="email"
                      value={email.email}
                      onChange={(e) => handleEmailChange(index, 'email', e.target.value)}
                      placeholder="email@example.com"
                      disabled={isSubmitting || isLoading}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      {index === 0 ? 'Type' : ''}
                    </label>
                    <select
                      value={email.emailType}
                      onChange={(e) => handleEmailChange(index, 'emailType', e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      disabled={isSubmitting || isLoading}
                    >
                      <option value="personal">Personal</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1 flex items-end justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => removeEmail(index)}
                      disabled={isSubmitting || isLoading || emails.length === 1}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Addresses */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-600" />
                  Addresses
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addAddress}
                  disabled={isSubmitting || isLoading}
                  className="inline-flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Address
                </Button>
              </div>
              {addresses.map((address, index) => (
                <div key={index} className="space-y-4 p-4 bg-gray-50 rounded-lg relative mb-4 last:mb-0 border border-gray-200">
                  <div className="absolute top-4 right-4 flex gap-1">
                    <button
                      type="button"
                      onClick={() => removeAddress(index)}
                      disabled={isSubmitting || isLoading || addresses.length === 1}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={index === 0 ? 'Street' : ''}
                      value={address.street}
                      onChange={(e) => handleAddressChange(index, 'street', e.target.value)}
                      placeholder="Street address"
                      disabled={isSubmitting || isLoading}
                    />
                    <Input
                      label={index === 0 ? 'City' : ''}
                      value={address.city}
                      onChange={(e) => handleAddressChange(index, 'city', e.target.value)}
                      placeholder="City"
                      disabled={isSubmitting || isLoading}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={index === 0 ? 'State' : ''}
                      value={address.state}
                      onChange={(e) => handleAddressChange(index, 'state', e.target.value)}
                      placeholder="State"
                      disabled={isSubmitting || isLoading}
                    />
                    <Input
                      label={index === 0 ? 'Country' : ''}
                      value={address.country}
                      onChange={(e) => handleAddressChange(index, 'country', e.target.value)}
                      placeholder="Country"
                      disabled={isSubmitting || isLoading}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={index === 0 ? 'Postal Code' : ''}
                      value={address.postalCode}
                      onChange={(e) => handleAddressChange(index, 'postalCode', e.target.value)}
                      placeholder="Postal code"
                      disabled={isSubmitting || isLoading}
                    />
                    <Input
                      label={index === 0 ? 'Landmark' : ''}
                      value={address.landmark}
                      onChange={(e) => handleAddressChange(index, 'landmark', e.target.value)}
                      placeholder="Nearby landmark"
                      disabled={isSubmitting || isLoading}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting || isLoading}
                className="flex-1 inline-flex items-center justify-center"
              >
                {isSubmitting || isLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {isEdit ? 'Update Contact' : 'Create Contact'}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
                disabled={isSubmitting || isLoading}
                className="inline-flex items-center"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
