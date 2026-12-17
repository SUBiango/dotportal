# Dot Portal Website

The Dot Portal landing page: a single-screen "portal" where the company's ideas
orbit the headline as dots. Clicking one wipes it open full screen.

Design system: [`docs/design-system.md`](docs/design-system.md).

## 🚀 Features

- **One screen**: No scrolling sections. Content opens in layers over the page.
- **Content-driven**: The ideas list in `index.html` generates the dots; add an `<li>` and a dot appears.
- **No dependencies**: Vanilla HTML, CSS and JS. No frameworks, no build step.
- **SEO Optimized**: Semantic HTML, full meta tags, JSON-LD for the company and each product.
- **Accessibility**: Real buttons, `aria-modal` dialogs, focus trapping and return, Esc to close, `prefers-reduced-motion` support.
- **Dark only**: There is no light theme and no theme toggle.

## 📁 Project Structure

```
dot-portal-website/
├── index.html              # Main HTML file
├── assets/
│   ├── css/
│   │   └── style.css       # Main stylesheet
│   └── js/
│       └── script.js       # JavaScript functionality
├── images/                 # Image assets
│   ├── logo.png
│   └── favicon/           # Favicon files
├── privacy-policy.html    # Legal page (shares .page-wrap styles)
├── terms-of-service.html  # Legal page (shares .page-wrap styles)
├── docs/
│   └── design-system.md   # Tokens, layout rules, component notes
├── package.json           # Project configuration
└── readme.md              # This file
```

## 🛠️ Tech Stack

- **HTML5**: Semantic markup
- **CSS3**: Grid, Flexbox, custom properties, `clip-path`, CSS animations
- **Vanilla JavaScript**: One IIFE, no frameworks, no build step
- **Google Fonts**: Space Grotesk (display) + Inter (body)
- **Icons**: Inline SVG — no icon library

## 🎨 Design System

- **Background**: `#0b0a09` (near-black) with a halftone dot texture
- **Paper**: `#faf7f2` (centre circle, menu sheet)
- **Accent**: `#e8491d` (orange — CTAs, the current pip, hovers)
- **Fonts**: Space Grotesk 500/700, Inter 400/500
- **Style**: Dark, editorial, one screen

Full reference: [`docs/design-system.md`](docs/design-system.md).

## 📱 Sections

1. **The portal**: Headline in the centre circle, ideas orbiting it as labelled dots.
2. **An idea (the wipe)**: Click a dot and a charcoal circle grows from it to fill the screen. Arrow keys, pips and swipe move between ideas; Esc closes.
3. **All ideas**: A full-screen list at `/#ideas`, also reachable from "Read all our ideas" and from the menu.
4. **Menu**: Products and company links on a full-screen cream sheet.

Company contact and registered details live in the footer.

## 🚀 Getting Started

### Prerequisites

- Node.js (for development server)
- Modern web browser

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dot-portal-website
```

2. Install dependencies (optional, for development server):
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

### Alternative (No Node.js required)

Simply open `index.html` in your web browser to view the website.

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with live reload
- `npm run start` - Start production server
- `npm run preview` - Preview the site on port 8080

### Customization

1. **Ideas (the dots)**: Edit the `<ol class="ideas">` inside `#ideas` in `index.html`. Each `<li>` needs an `<h3>` (two or three words, shown under the dot) and a `<p>` (the statement). The dots rebuild themselves.
2. **Products**: Listed in two places — the menu sheet and the footer nav. Update both. Give a product a link only once it has a public URL; otherwise leave it as plain text.
3. **Colors**: CSS custom properties at the top of `assets/css/style.css`.
4. **Ring size**: The `--stage` custom property on `.hero` drives both the rings and the type inside the centre circle.
5. **Fonts**: Update the Google Fonts link in `index.html`, `privacy-policy.html` and `terms-of-service.html`.

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- iOS Safari (latest)
- Android Chrome (latest)

## 📈 Performance

- **Load Time**: < 2 seconds on 3G
- **Lighthouse Score**: 90+ across all metrics
- **Mobile-First**: Optimized for mobile devices
- **No External Dependencies**: Minimal external resources

## 🎯 SEO Features

- Semantic HTML structure
- Meta tags for social sharing
- Open Graph tags
- Twitter Card support
- Structured data ready
- Sitemap friendly

## 📞 Contact

For questions or support, please contact:
- Email: hello@dotportal.com
- Website: [dotportal.com](https://dotportal.com)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

Built with ❤️ by Dot Portal
