# AAAO Swarm AI — Frontend

## Overview

The **AAAO Swarm AI Frontend** is a Next.js dashboard for monitoring and ad-hoc deployment of Kaggle kernel LLM sessions. This repository provides the user interface for:

- Real-time session grid showing CPU/GPU/TPU kernel status
- Ad-hoc model deployment to vLLM servers
- Model marketplace with tag-based filtering
- Inference metrics and monitoring
- Session lifecycle controls

## Prerequisites

- Node.js 18+ (or use the provided Docker image)
- Backend running at `http://localhost:8000` (or configured via `NEXT_PUBLIC_API_URL`)

## Quick Start (Local Development)

### 1. Install Dependencies

```bash
cd aaao-swarm-ai-frontend
npm install
# or
yarn install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your backend URL:
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

The dashboard will be available at `http://localhost:3000`.

### 4. Access the Dashboard

Open `http://localhost:3000` to see:
- **Session Grid**: Real-time cards showing each Kaggle session
- **Ad-hoc Deployment**: Deploy models on demand
- **Model Marketplace**: Browse and deploy open LLMs
- **Metrics Panel**: Inference latency, tokens/second, error rates

## API Configuration

The frontend connects to the backend via axios. Configure the base URL in one of two ways:

### Option A: Environment Variable

```env
# .env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Option B: Next.js Configuration

Set the base URL in `next-config.js` or via Next.js environment variables.

### Custom Endpoints

The API client (`src/lib/api.ts`) provides these endpoints:

| Endpoint | Description |
|----------|-------------|
| `api.sessions.list()` | List all sessions |
| `api.sessions.status(id)` | Get session status |
| `api.sessions.spin()` | Spin new CPU session |
| `api.sessions.terminate(id)` | Terminate session |
| `api.models.list()` | List models in registry |
| `api.models.deploy(modelId, hardware)` | Deploy model ad-hoc |
| `api.inference.completions()` | Proxy inference request |
| `api.health.check()` | Health check |

## Architecture

```
aaao_swarm_ai_frontend/
├── src/
│   ├── app/           # Next.js app router pages
│   │   └── dashboard/ # Main dashboard page
│   ├── components/    # React components
│   │   ├── SessionCard.tsx    # Individual session card
│   │   ├── DeployModal.tsx    # Ad-hoc deploy form
│   │   ├── ModelMarketplace.tsx # Model registry UI
│   │   └── MetricsChart.tsx   # Inference metrics panel
│   ├── lib/           # API client and utilities
│   │   └── api.ts       # Axios instance with backend endpoints
│   ├── store/         # Zustand state management
│   │   └── sessionStore.ts # Session state + persistence
│   └── styles/        # Tailwind CSS configuration
├── package.json       # Dependencies and scripts
├── tailwind.config.js # Tailwind theme config
├── postcss.config.js  # PostCSS plugins
└── next.config.js     # Next.js configuration
```

## Key Features (Per Plan Section 8)

### Session Grid

- Real-time cards showing each Kaggle session
- Color-coded status indicators (healthy/draining/unhealthy)
- Hardware type icons (SVG-based CPU/GPU/TPU indicators)
- Time-to-expiry display with warning at 30 min
- Action buttons: Deploy, Terminate

### Ad-hoc Deployment

- Model selection from registry or custom URL input
- Hardware type selection (CPU / GPU / TPU)
- Jailbroken/uncensored model acknowledgment checkbox
- One-click deployment via backend API
- Success feedback and session refresh

### Model Marketplace

- Browse models from the backend registry
- Tag filters (jailbroken, uncensored, custom)
- Size category display (small/medium/large/xlarge)
- One-click deploy with hardware recommendation
- Custom model URL support

### Metrics Panel

- Average latency (ms) with progress bar
- Tokens per second throughput
- Error rate percentage
- Total request count
- Real-time updates from session store

## Docker Deployment

```bash
# Build the image
docker build -t aaao-swarm-ai-frontend .

# Or use the full stack with Docker Compose (backend + frontend)
# Note: Frontend is typically deployed to Vercel/Netlify
```

## Production Deployment

### Vercel/Netlify

1. Connect your GitHub repository to Vercel/Netlify
2. Set environment variables in the dashboard:
   - `NEXT_PUBLIC_API_URL` (your backend URL)
   - `KAGGLE_USERNAME` / `KAGGLE_KEY` (if needed client-side)
3. Deploy on push to `main`

### Self-Hosted Next.js

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Development

### Adding New Components

1. Create component in `src/components/`
2. Export from the component directory if needed
3. Add page route in `src/app/` (Next.js app router)
4. Update navigation in parent layouts

### State Management

The app uses **Zustand** for state management with localStorage persistence
(`sessionStore.ts`). Key state:
- `sessions`: Array of session cards
- `loading`: Fetch state
- `error`: Error messages
- Actions: `fetchSessions`, `refreshSession`, `spinCpuSession`, `terminateSession`

### Styling

Uses **Tailwind CSS** with a custom configuration in `tailwind.config.js`.
Components use utility-first classes for rapid styling.

## Security

- Kaggle credentials are managed on the backend only
- Frontend does not handle API keys directly
- API calls are authenticated via backend session management
- Model deployment responsibility lies with the user (see "Jailbroken Models" note below)

## Jailbroken / Custom Models

> **Full flexibility is supported.** The frontend includes a "Custom model URL" field
> for deploying any Hugging Face model. When deploying jailbroken or uncensored models:
>
> - You acknowledge responsibility for the model and its outputs
> - Models run in isolated Kaggle vLLM sessions
> - No built-in filtering — you are responsible for compliance
> - The acknowledgment checkbox must be enabled before deploying

## License

MIT