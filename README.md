# Hacker News X

A modern, sleek interface for Hacker News built with Next.js, TypeScript, and shadcn/ui.

## Features

- 🎨 **Modern UI**: Clean, responsive design with shadcn/ui components
- 📱 **Mobile-First**: Fully responsive layout that works on all devices
- ⚡ **Fast Loading**: Optimized API routes and loading states
- 🌙 **Dark Mode**: Built-in dark mode support
- 🔄 **Real-time Data**: Fetches latest stories from Hacker News API
- 📊 **Multiple Views**: Top, New, and Best stories tabs
- 🚀 **Vercel Ready**: Optimized for deployment on Vercel

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Deployment**: Vercel

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd hacker-news-x
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## API Routes

The application includes a serverless API route at `/api/stories` that:
- Fetches data from the Hacker News API
- Handles CORS issues by proxying requests
- Supports different story types: `top`, `new`, `best`
- Returns formatted story data

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will automatically detect Next.js and deploy

### Environment Variables

No environment variables are required for basic functionality.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── stories/
│   │       └── route.ts          # API route for fetching stories
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page component
├── components/
│   └── ui/                       # shadcn/ui components
├── lib/
│   └── utils.ts                  # Utility functions
└── types/
    └── hackernews.ts             # TypeScript type definitions
```

## Features in Detail

### Story Cards
- Numbered ranking badges
- Clickable titles that open in new tabs
- Story metadata (points, author, time, comments)
- Domain extraction for external links
- Hover effects and smooth transitions

### Navigation
- Tab-based navigation between story types
- Loading states with skeleton components
- Error handling for failed requests

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Optimized typography and spacing
- Touch-friendly interactions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.