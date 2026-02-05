# ThreatModel AI - Copilot Instructions

This is a Next.js threat modeling application that uses AI to generate STRIDE-based threat models and security recommendations.

## Project Overview

**Type**: Next.js Web Application  
**Language**: TypeScript  
**Purpose**: AI-powered threat modeling and risk analysis  
**Status**: Development complete, ready for enhancement

## Key Technologies

- Next.js 16+ (App Router)
- React with TypeScript
- Tailwind CSS for styling
- Recharts for data visualization
- Zustand for state management
- React Hot Toast for notifications
- Lucide React for icons

## Project Structure

- `src/app/` - Next.js pages and API routes
- `src/components/` - React components (file upload, threat analysis, recommendations)
- `src/lib/` - Business logic (AI generation, STRIDE utilities, type definitions)
- `public/uploads/` - File upload storage

## Core Features

1. **Threat Generation API** (`/api/threats`)
   - Accepts business case descriptions
   - Returns AI-generated threats with risk scores
   - Provides mitigation strategies and recommendations

2. **File Upload API** (`/api/upload`)
   - Accepts PDF, TXT, DOC, DOCX files (max 10MB)
   - Stores files in `public/uploads/`
   - Returns file path for processing

3. **Main Application** (`/page.tsx`)
   - User interface for threat model generation
   - Real-time threat visualization
   - Risk analytics with charts
   - Expandable threat details

## Available Scripts

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint checks

## Development Guidelines

### When Adding Features

1. Follow TypeScript strict mode
2. Use React functional components with hooks
3. Maintain consistent styling with Tailwind CSS
4. Add proper error handling and user feedback via toast notifications
5. Update type definitions in `src/lib/models/types.ts`

### When Modifying Threat Logic

1. Edit `src/lib/stride/stride-utils.ts` for STRIDE framework changes
2. Update `src/lib/ai/ai-generator.ts` for threat generation logic
3. Maintain backward compatibility with existing type definitions

### Current Implementation Notes

- **AI Integration**: Currently uses mock threat generation. Replace with actual LLM API (OpenAI, Claude, etc.)
- **File Parsing**: File upload accepts documents but mock implementation doesn't parse content. Implement actual document parsing.
- **Persistence**: No database integration yet. Threats are generated per request and not persisted.
- **Authentication**: No user authentication implemented. Can be added with NextAuth.js

## Next Steps for Enhancement

1. Integrate real LLM API for actual threat generation
2. Add database support (PostgreSQL, MongoDB, etc.)
3. Implement document parsing for uploaded files
4. Add user authentication
5. Create threat model history/storage
6. Add compliance mapping (OWASP, CWE, etc.)
7. Implement PDF/Excel export functionality
8. Add multi-user collaboration features

## Environment Setup

No special environment variables required for development.

For AI integration, add the following environment variable to `.env.local`:
```
OPENAI_API_KEY=your-openai-api-key-here
```

## Debugging Tips

- Dev server runs on `http://localhost:3000`
- Network requests can be inspected in browser DevTools
- API responses are logged to console
- Error toast notifications appear for failed operations

## Common Tasks

### View Threat Model Results
1. Enter business case in textarea on main page
2. Click "Generate Threat Model"
3. Results display in the right panel with analytics and recommendations

### Upload a Business Case Document
1. Use the file upload area below the textarea
2. Supports PDF, TXT, DOC, DOCX files
3. File path is used for context in threat generation

### Customize STRIDE Framework
Edit `src/lib/stride/stride-utils.ts` to change:
- Category definitions
- Risk scoring calculations
- Threat grouping logic

## Performance Considerations

- Recharts visualizations are responsive and optimized
- Next.js automatically optimizes images and assets
- Turbopack provides fast rebuild times during development

## Known Limitations

- Mock threat data is generated randomly, not from actual analysis
- No real document content parsing from uploaded files
- No threat model persistence between sessions
- No real-time collaboration features

---

For detailed documentation, see [README_THREATMODEL.md](../README_THREATMODEL.md)
