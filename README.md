# React + Vite Starter Template

A modern React starter template powered by Vite, pre-configured with:

- ⚡ Vite for fast development
- ⚛️ React
- 🎨 Tailwind CSS setup
- 🔐 Public & Private page routing
- 📁 Clean project structure
- 🚀 Ready for scalable applications

---

## Features

### Tailwind CSS Setup

Preconfigured Tailwind CSS with:

- Tailwind installed and configured
- PostCSS support
- Utility-first styling workflow
- Easy customization

### Page Routing

Built-in routing using React Router with:

- Public routes
- Protected/private routes
- Route guard example
- Layout-ready structure

---

## Tech Stack

- React
- Vite
- Tailwind CSS
- React Router DOM

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd <project-name>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

App will run at:

```bash
http://localhost:5173
```

---

## Build for Production

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

---

## Project Structure

```bash
src/
│
├── pages/              # Application pages
│   ├── public/         # Public pages
│   └── private/        # Protected pages
│
├── routes/             # Route configuration
│   ├── PublicRoute.jsx
│   └── PrivateRoute.jsx
│
├── components/         # Reusable components
├── layouts/            # Layout components
├── hooks/              # Custom hooks
├── services/           # API / external services
├── utils/              # Utility functions
│
├── App.jsx
└── main.jsx
```

---

## Routing Example

### Public Route

```jsx
<Route path="/login" element={<LoginPage />} />
```

### Private Route

```jsx
<Route
  path="/dashboard"
  element={
    <PrivateRoute>
      <DashboardPage />
    </PrivateRoute>
  }
/>
```

---

## Tailwind Usage

Example component:

```jsx
export default function Button() {
  return (
    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
      Click Me
    </button>
  );
}
```

---

## Recommended Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense

---

## Future Improvements

- Authentication integration
- State management setup
- API layer abstraction
- Dark mode
- Testing setup

---

## License

MIT License
