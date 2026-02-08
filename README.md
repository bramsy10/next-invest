# Nexa Invest Proto1

Investment tracking and portfolio management platform built with React, TypeScript, and Supabase.

## Features

- User authentication with Supabase
- Paper trading portfolio management
- Real-time market data integration with Alpha Vantage
- Multiple investment strategies (Defensive, Balanced, Aggressive)
- Interactive charts and visualizations
- Responsive design with Tailwind CSS

## Tech Stack

- React 18
- TypeScript
- Vite
- Supabase (Database & Authentication)
- Tailwind CSS
- Recharts
- React Router

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Alpha Vantage API key

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

## Environment Variables

The following environment variables are required:

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `VITE_ALPHA_VANTAGE_API_KEY`: Your Alpha Vantage API key

## Deployment on Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel project settings
4. Deploy

The `vercel.json` configuration is already set up for optimal deployment.

## Build for Production

```bash
npm run build
```

The optimized build will be in the `dist` directory with code-splitting for improved performance.
