# LLM Council

A React web application that enables users to query multiple Large Language Models simultaneously, have them review each other's responses, and produce a synthesized final answer through a "council" deliberation process.

## Features

- **Multi-LLM Querying**: Send your question to multiple LLMs simultaneously
- **Peer Review**: Models anonymously evaluate and rank each other's responses
- **Chairman Synthesis**: A designated model synthesizes the best insights into a final answer
- **Token Authentication**: Supports both staging and production Grazie environments
- **Real-time Streaming**: Watch responses generate in real-time
- **Dark/Light Mode**: Toggle between themes

## Prerequisites

- Node.js 18+
- Grazie JWT tokens (staging and/or production)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Setup

The application requires Grazie JWT tokens for authentication. You'll be prompted to enter these during the onboarding flow:

- **Staging Token**: For development and testing (STGN environment)
- **Production Token**: For production use (PROD environment)

Tokens are stored securely in session storage and validated against the respective Grazie environments.

## Usage

### 1. Authentication
Enter your Grazie JWT tokens during the guided onboarding flow. At least one valid token is required.

### 2. Model Selection
- Select 2-6 LLM models to participate in the council
- Designate one model as the "Chairman" (defaults to Claude Opus 4.5 if available)
- Switch between staging and production environments if both tokens are valid

### 3. Query Input
Enter your question or prompt. The council will begin deliberating once you submit.

### 4. Council Deliberation

**Stage 1 - First Opinions**: Each selected model provides their independent response to your question.

**Stage 2 - Peer Review**: Models anonymously evaluate and rank each other's responses. Responses are labeled (A, B, C...) to prevent bias.

**Stage 3 - Chairman Synthesis**: The Chairman model synthesizes all insights and rankings into a comprehensive final answer.

### 5. Review Results
- View individual responses from each model
- Examine peer evaluations and aggregate rankings
- Read the Chairman's synthesized final answer
- Toggle between anonymous and revealed model names in evaluations

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components (Button, Card, Tabs, etc.)
│   ├── auth/            # Authentication and onboarding
│   ├── models/          # Model selection interface
│   ├── council/         # Council deliberation stages
│   └── layout/          # Layout components (Header)
├── contexts/            # React Context providers
│   ├── ThemeContext     # Dark/light mode
│   ├── AuthContext      # Token management
│   └── CouncilContext   # Council state management
├── services/            # API services
│   ├── grazie.ts        # Grazie API client
│   └── council.ts       # Council deliberation logic
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## Technology Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 3.4
- **State Management**: React Context + useReducer
- **API Client**: Fetch API with streaming support

## API Integration

The application integrates with the Grazie LLM service:

- **Staging**: `https://api.app.stgn.grazie.aws.intellij.net`
- **Production**: `https://api.jetbrains.ai`

### Endpoints Used

- `GET /user/v5/llm/profiles` - Fetch available models
- `POST /user/v5/llm/chat/stream/v8` - Stream chat completions

## Design System

The visual design follows the orca-lab design system:

- **Colors**: Dark-first design with accent colors (purple, blue, green)
- **Typography**: Inter for body text, JetBrains Mono for code
- **Components**: Cards, badges, tabs, progress indicators
- **Animations**: Subtle transitions and loading states

## License

Private - JetBrains internal use only.
