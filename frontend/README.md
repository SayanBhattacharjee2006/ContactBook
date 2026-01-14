# Contact Manager Frontend

A modern, responsive React frontend for the Contact Manager application built with React, Zustand, React Router DOM, and Tailwind CSS.

## Features

- 🔐 **Authentication**: Login and registration with JWT token management
- 👥 **Contact Management**: Full CRUD operations for contacts
- 🔍 **Search**: Real-time search functionality for contacts
- ⭐ **Favorites**: Mark contacts as favorites
- 📱 **Responsive Design**: Beautiful UI that works on all devices
- 🎨 **Modern UI**: Clean, intuitive interface built with Tailwind CSS
- 🔒 **Protected Routes**: Secure routing with authentication checks

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Zustand** - State management
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on port 5000

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Spinner.jsx
│   ├── pages/          # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ContactList.jsx
│   │   ├── ContactDetail.jsx
│   │   └── ContactForm.jsx
│   ├── services/       # API service layer
│   │   ├── auth.service.js
│   │   └── contact.service.js
│   ├── stores/         # Zustand state stores
│   │   ├── authStore.js
│   │   └── contactStore.js
│   ├── lib/           # Utilities
│   │   └── axios.js
│   ├── App.jsx        # Main app component with routing
│   ├── main.jsx       # Entry point
│   └── index.css      # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## API Configuration

The frontend is configured to connect to the backend API running on `http://localhost:5000`. The API base URL is set in `vite.config.js` as a proxy, so all API calls are automatically proxied.

## Features Overview

### Authentication
- User registration and login
- JWT token management
- Protected routes
- Automatic token refresh

### Contact Management
- View all contacts in a beautiful grid layout
- Create new contacts with detailed information
- Edit existing contacts
- Delete contacts with confirmation
- View contact details with all information
- Mark contacts as favorites

### Search
- Search contacts by name or company
- Real-time search results
- Clear search to view all contacts

## Usage

1. **Register/Login**: Start by creating an account or logging in
2. **View Contacts**: Browse all your contacts in the main dashboard
3. **Add Contact**: Click "Add Contact" to create a new contact
4. **View Details**: Click on any contact card to view full details
5. **Edit/Delete**: Use the buttons on contact cards or detail page
6. **Search**: Use the search bar to find specific contacts
7. **Favorites**: Click the star icon to mark contacts as favorites

## Environment Variables

No environment variables are required for the frontend. The API URL is configured in `vite.config.js`.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

ISC
