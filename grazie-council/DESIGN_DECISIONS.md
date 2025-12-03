# Design Decisions Document

This document explains the key UI/UX and technical decisions made during the development of the LLM Council web application.

## Technical Decisions

### 1. React with Vite

**Decision**: Use React 19 with Vite as the build tool.

**Rationale**:
- Vite provides fast HMR (Hot Module Replacement) for rapid development
- React 19 offers the latest features and performance improvements
- TypeScript integration is seamless with Vite's built-in support
- Modern ES module support enables efficient code splitting

### 2. State Management: Context + useReducer

**Decision**: Use React Context with useReducer instead of external state libraries (Redux, Zustand, etc.)

**Rationale**:
- The application has a well-defined, linear flow (onboarding → selection → query → deliberation)
- State complexity is moderate - a reducer pattern handles it well
- No need for external dependencies reduces bundle size
- Three contexts separate concerns cleanly:
  - `ThemeContext`: Theme state (dark/light)
  - `AuthContext`: Authentication and token management
  - `CouncilContext`: Council deliberation state

### 3. Tailwind CSS for Styling

**Decision**: Use Tailwind CSS 3.4 with custom design tokens.

**Rationale**:
- Matches the styling approach used in orca-lab reference project
- Utility-first approach enables rapid UI development
- Custom color tokens maintain consistency with the design system
- No runtime CSS-in-JS overhead
- Easy to implement dark/light mode with class-based theming

### 4. Fetch API with Streaming

**Decision**: Use native Fetch API with ReadableStream for API calls instead of axios or other libraries.

**Rationale**:
- Native streaming support for Server-Sent Events (SSE)
- No additional dependencies needed
- AsyncGenerator pattern provides clean streaming abstraction
- Direct control over request/response handling

### 5. Session Storage for Tokens

**Decision**: Store JWT tokens in sessionStorage rather than localStorage or cookies.

**Rationale**:
- Tokens are sensitive and shouldn't persist beyond the session
- sessionStorage is cleared when the tab/window closes
- No server-side component means cookies aren't necessary
- Simple API for storage operations

## UI/UX Decisions

### 1. Guided Onboarding Flow

**Decision**: Implement a multi-step wizard for token entry rather than a simple form.

**Rationale**:
- First-time users need context about why tokens are needed
- Progressive disclosure reduces cognitive load
- Inline validation provides immediate feedback
- Step indicators show progress and set expectations
- Follows modern developer tool onboarding patterns

### 2. Card-Based Model Selection

**Decision**: Display models in a responsive grid of cards with selection state.

**Rationale**:
- Cards provide enough space for model details (name, provider, context limit)
- Visual selection state (border highlight) is clear
- Chairman badge clearly indicates the designated leader
- Search/filter enables quick navigation in long model lists

### 3. Tabbed Interface for Responses

**Decision**: Use tabs to display individual model responses rather than a single scrolling view.

**Rationale**:
- Responses can be lengthy; tabs prevent overwhelming scrolling
- Easy comparison by clicking between tabs
- Status indicators on tabs show loading/error states
- Badge on chairman tab identifies the synthesis author

### 4. Anonymized Peer Review with Toggle

**Decision**: Show anonymous labels (Response A, B, C) by default with option to reveal model names.

**Rationale**:
- Maintains the integrity of the anonymization during review
- Users can see the raw evaluation without bias
- Toggle allows exploration once initial review is complete
- Teaches users about the council process

### 5. Stepper Progress Indicator

**Decision**: Display a prominent stepper showing the three deliberation stages.

**Rationale**:
- Clear progress indication reduces uncertainty during long operations
- Users know what stage is currently executing
- Completed stages are visually marked
- Supports the mental model of a "deliberation process"

### 6. Real-time Streaming Display

**Decision**: Show responses as they stream rather than waiting for completion.

**Rationale**:
- Reduces perceived wait time for long responses
- Provides immediate feedback that the system is working
- Users can start reading before completion
- Cursor animation indicates active generation

### 7. Dark-First Design

**Decision**: Default to dark mode with light mode available.

**Rationale**:
- Matches the orca-lab design system defaults
- Reduced eye strain for extended use
- Professional appearance for developer tools
- Toggle available for user preference

### 8. Aggregate Rankings Display

**Decision**: Show aggregate rankings as a visual leaderboard with medals.

**Rationale**:
- Quick summary of peer review results
- Medal metaphor (gold, silver, bronze) is intuitive
- Average rank provides quantitative insight
- Helps users identify which responses were most valued

## Architecture Decisions

### 1. Service Layer Separation

**Decision**: Separate `GrazieService` (API client) from `CouncilService` (business logic).

**Rationale**:
- Single responsibility principle
- GrazieService is reusable for other Grazie integrations
- CouncilService encapsulates the deliberation algorithm
- Easier to test each layer independently

### 2. Component Organization

**Decision**: Organize components by feature domain rather than type.

```
components/
├── ui/        # Shared UI primitives
├── auth/      # Authentication flow
├── models/    # Model selection
├── council/   # Deliberation stages
└── layout/    # App layout
```

**Rationale**:
- Feature-based organization scales better
- Related components are co-located
- UI primitives are shared across features
- Easy to find code for specific functionality

### 3. Type Definitions

**Decision**: Centralize type definitions in a single `types/index.ts` file.

**Rationale**:
- Single source of truth for data structures
- Easy to import types across the application
- Supports documentation through type definitions
- Enables IDE autocomplete everywhere

## Trade-offs Acknowledged

### 1. No Persistent Conversation History

**Trade-off**: Council results are not persisted beyond the session.

**Reasoning**:
- Reduces complexity for MVP
- No backend storage needed
- Users can copy/export results manually
- Can be added in future version if needed

### 2. No Custom Prompts

**Trade-off**: Users cannot customize the evaluation or synthesis prompts.

**Reasoning**:
- Curated prompts ensure consistent results
- Reduces user confusion
- Advanced customization adds complexity
- Default prompts are optimized for quality

### 3. Single Page Application

**Trade-off**: All views are rendered in a single page without routing.

**Reasoning**:
- Application has linear flow, not complex navigation
- No need for URL state management
- Simpler implementation
- Could add routing later if multi-session support is added

## Future Considerations

1. **Server-Side Session Management**: For persistent history and token refresh
2. **WebSocket Support**: For more efficient real-time updates
3. **Export Functionality**: PDF/Markdown export of council results
4. **Custom Prompt Templates**: Advanced users could customize prompts
5. **Model Comparison Analytics**: Track which models perform best over time
