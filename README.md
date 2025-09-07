# Hacker News X

A modern, sleek interface for Hacker News built with Next.js, TypeScript, and shadcn/ui.

## Features

- 🎨 **Modern UI**: Clean, flat design with shadcn/ui components
- 📱 **Responsive Layout**: Two-panel layout similar to Gmail
- ⚡ **Fast Loading**: Optimized API routes and loading states
- 🌙 **Dark/Light Mode**: Built-in theme toggle with localStorage persistence
- 🔄 **Real-time Data**: Fetches latest stories from Hacker News API
- 📊 **Multiple Views**: Top, New, and Best stories tabs
- 💬 **Comments Panel**: Click any story to view comments in the right panel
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

The application includes two serverless API routes:

### `/api/stories`
- Fetches data from the Hacker News API
- Handles CORS issues by proxying requests
- Supports different story types: `top`, `new`, `best`
- Returns formatted story data

### `/api/comments`
- Fetches comments for a specific story
- Handles CORS issues by proxying requests
- Returns formatted comment data with HTML content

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

### Two-Panel Layout
- **Left Panel**: Stories list with flat, minimal design
- **Right Panel**: Comments view (Gmail-style)
- Click any story to view its comments
- Responsive design that works on all screen sizes

### Story Cards
- Numbered ranking badges
- Flat design with subtle hover effects
- Story metadata (points, author, time, comments)
- Domain extraction for external links
- Selected state highlighting

### Comments Panel
- Real-time comment loading
- HTML content rendering
- Author and timestamp information
- Scrollable comment list
- Loading states and error handling

### Theme Support
- Dark/Light mode toggle with smooth animations
- localStorage persistence for theme preference
- System preference detection on first visit
- Consistent design across themes

### Navigation
- Tab-based navigation with smooth sliding animations
- Loading states with skeleton components
- Error handling for failed requests
- Independent scrolling for stories and comments panels

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.