# Sri Spiritual Shop - React Application

A beautiful, modern React-based website for Sri Spiritual Shop, featuring authentic spiritual products (crystals, yantras, rudrakshas) and traditional puja services.

## Features

- ⚛️ **React 18** with modern hooks and functional components
- 🎨 **Modern UI/UX** with smooth animations and transitions
- 📱 **Fully Responsive** design for mobile, tablet, and desktop
- 🧭 **React Router** for smooth navigation
- 🎯 **Component-based** architecture for maintainability
- 💅 **Modular CSS** for each component

## Project Structure

```
sri-spiritual-shop/
├── src/
│   ├── components/
│   │   ├── Header.jsx      # Navigation header with sticky behavior
│   │   ├── Hero.jsx        # Hero section with CTA
│   │   ├── Products.jsx    # Products showcase (Crystals, Yantras, Rudrakshas)
│   │   ├── Pujas.jsx       # Puja services information
│   │   ├── About.jsx       # About section with features
│   │   ├── Contact.jsx     # Contact form and information
│   │   └── Footer.jsx      # Footer with links
│   ├── styles/
│   │   ├── index.css       # Global styles and CSS variables
│   │   ├── App.css         # Main app styles
│   │   ├── Header.css      # Header component styles
│   │   ├── Hero.css        # Hero component styles
│   │   ├── Products.css    # Products component styles
│   │   ├── Pujas.css       # Pujas component styles
│   │   ├── About.css       # About component styles
│   │   ├── Contact.css     # Contact component styles
│   │   └── Footer.css      # Footer component styles
│   ├── App.jsx             # Main app component
│   └── main.jsx            # Entry point
├── index-react.html        # HTML template
├── package.json            # Dependencies and scripts
└── vite.config.js          # Vite configuration

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd "c:\AI Projects\Sri Spiritual Shop Webpage"
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

Start the development server:
```bash
npm run dev
```

The application will open automatically in your browser at `http://localhost:3000`

### Building for Production

Create an optimized production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Components Overview

### Header
- Sticky navigation bar
- Active section highlighting
- Smooth scroll to sections

### Hero
- Eye-catching hero section
- Call-to-action button
- Animated text elements

### Products
- Three main product categories
- Interactive product cards
- Hover effects and animations

### Pujas
- Four puja service cards
- Benefits listing
- Booking functionality

### About
- Company information
- Feature highlights
- Grid layout for features

### Contact
- Contact information display
- Interactive contact form
- Form validation

### Footer
- Quick links
- Product and service listings
- Social links placeholder

## Customization

### Colors
Edit the CSS variables in `src/styles/index.css`:
```css
:root {
  --primary-color: #8B4513;
  --secondary-color: #DAA520;
  --accent-color: #FF6B35;
  /* ... more variables */
}
```

### Content
Each component has its data defined at the top of the file for easy customization.

## Technologies Used

- **React 18.2** - UI library
- **React Router DOM 6.20** - Routing
- **Vite 5.0** - Build tool
- **CSS3** - Styling
- **Google Fonts** - Typography (Montserrat & Cormorant Garamond)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

© 2025 Sri Spiritual Shop. All rights reserved.

## Contact

For any inquiries, please contact:
- Email: info@srispiritualshop.com
- Phone: +91 XXXXX XXXXX
