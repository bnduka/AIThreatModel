# ThreatModel AI

A Next.js web application for AI-powered threat modeling, STRIDE-based risk analysis, and security recommendations.

## Features

- **AI-Powered Threat Generation**: Generate comprehensive threat models from business case descriptions using AI
- **STRIDE Framework**: Categorize and analyze threats across Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege
- **Risk Analysis**: Automatic risk scoring and prioritization based on impact and likelihood
- **Visual Analytics**: Interactive charts showing risk distribution and STRIDE category breakdown
- **Recommendations**: AI-generated security recommendations based on identified threats
- **File Upload Support**: Upload business case documents for analysis
- **Findings Tracker**: Track threats through status workflow (Open → In Progress → Resolved) with assignment and scheduling
- **STRIDE Definitions**: Educational reference page with detailed explanations and mitigation strategies for each category
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 16+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: React with Lucide icons
- **Data Visualization**: Recharts
- **State Management**: Zustand
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── threats/     # API endpoint for threat generation
│   │   └── upload/      # API endpoint for file uploads
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Main application page
│   └── globals.css      # Global styles
├── components/
│   ├── file-upload.tsx  # File upload component
│   └── threat-analysis/
│       ├── threat-list.tsx      # Display threats with details
│       ├── threat-analytics.tsx # Data visualization
│       └── recommendations.tsx   # Display AI recommendations
├── lib/
│   ├── ai/
│   │   └── ai-generator.ts      # AI threat generation logic
│   ├── models/
│   │   └── types.ts             # TypeScript type definitions
│   └── stride/
│       └── stride-utils.ts      # STRIDE utilities and calculations
└── public/
    └── uploads/         # Uploaded file storage
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Dependencies are already installed
2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Generate Threat Model from Text

1. Enter a business case description in the textarea
2. Click "Generate Threat Model"
3. View identified threats, analytics, and recommendations
4. Threats automatically populate in the Findings Tracker

### Track Threats in Findings Tracker

1. Click the **Findings Tracker** button in the header
2. View all identified threats in a table format
3. Filter by status (Open, In Progress, Resolved) or STRIDE category
4. Change threat status by selecting from the status dropdown
5. Assign to team members and set due dates
6. Track progress until all threats are resolved

### View STRIDE Definitions

1. Click the **STRIDE Definitions** button in the header
2. Review detailed explanations for each STRIDE category
3. Learn about specific mitigations and security controls
4. Reference while analyzing threats

### Upload Business Case Document

1. Drag and drop a file (PDF, TXT, DOC, DOCX) or click to select
2. The file path will be used to generate the threat model
3. Results will be displayed automatically and added to Findings Tracker

### Analyze Threats

- Click on any threat card to expand and view detailed mitigation strategies
- View risk distribution and STRIDE category breakdown in the analytics section
- Review AI-generated recommendations for security improvements

## Key Pages

### Main Threat Model Generator (`/`)
- Generate threats from business case descriptions
- Upload business case documents
- View real-time threat analytics and recommendations
- Threats auto-populate to Findings Tracker

### Findings Tracker (`/findings-tracker`)
- Track all identified threats through resolution workflow
- Filter by status and STRIDE category
- Assign threats to team members
- Set due dates for remediation
- View summary statistics of threat status
- Inline editing of assignments and due dates
- Risk scoring visualization

### STRIDE Definitions (`/stride-definitions`)
- Educational reference for STRIDE framework
- Detailed definitions for each category
- Real-world examples
- Mitigation strategies
- Security controls

## API Endpoints

### POST `/api/threats`
Generate a threat model from a business case description.

**Request:**
```json
{
  "businessCase": "Description of your system or application",
  "threatCount": 10
}
```

**Response:**
```json
{
  "threats": [
    {
      "id": "threat-123",
      "category": "Spoofing",
      "title": "User Identity Spoofing",
      "description": "...",
      "impact": "High",
      "likelihood": "Medium",
      "riskScore": 6,
      "mitigation": "...",
      "controls": ["MFA", "Authentication"]
    }
  ],
  "summary": "...",
  "recommendations": [...]
}
```

### POST `/api/upload`
Upload a business case document.

**Request:** Form data with file field
**Response:**
```json
{
  "success": true,
  "filePath": "/uploads/timestamp-filename.pdf",
  "fileName": "filename.pdf"
}
```

## Configuration

### Environment Variables

- `OPENAI_API_KEY` (required): For actual LLM integration with OpenAI API

### Next.js Config

The default configuration includes:
- TypeScript support
- Tailwind CSS
- ESLint configuration
- App Router
- Turbopack for fast development builds

## Development

### Build for Production
```bash
npm run build
npm start
```

### Run ESLint
```bash
npm run lint
```

### Type Checking
```bash
npx tsc --noEmit
```

## Customization

### Integrate Real AI Service

Replace the mock implementation in `src/lib/ai/ai-generator.ts` with actual API calls to:
- OpenAI GPT-4
- Claude (Anthropic)
- Azure OpenAI
- Your custom LLM service

### Modify STRIDE Categories

Edit `src/lib/stride/stride-utils.ts` to customize STRIDE definitions and risk calculations.

### Extend Threat Data

Enhance threat detection by modifying the mock threat data in `ai-generator.ts` or connecting to a backend service.

### Add Database Persistence for Findings

The Findings Tracker currently uses in-memory Zustand store. To add database persistence:

1. Add database library (Prisma, TypeORM, etc.)
2. Create database schema for findings
3. Update store methods in `src/lib/store/findings-store.ts` to query database
4. Add API endpoints for database operations

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Set environment variables (OPENAI_API_KEY)
4. Deploy

### Other Platforms

Build and deploy the static/server files:
```bash
npm run build
npm start
```

## Future Enhancements

- [ ] Database integration for persistent threat models and findings
- [ ] User authentication and project management
- [ ] Threat model templates
- [ ] Findings persistence across sessions
- [ ] Multi-user collaboration with role-based access
- [ ] Bulk operations on findings (status, assign, delete)
- [ ] Compliance mapping (OWASP, NIST, CWE, etc.)
- [ ] Export to PDF/Excel with charts and findings
- [ ] Advanced file parsing for document analysis
- [ ] Audit logging for all threat and finding changes
- [ ] SLA tracking and alerts for due dates
- [ ] Integration with Jira, GitHub Issues, Azure DevOps
- [ ] Real-time collaboration features
- [ ] Risk trend charts and analytics over time

## Documentation

- **Main Guide**: [README_THREATMODEL.md](README_THREATMODEL.md) - Overview and getting started
- **Findings Tracker Guide**: [FINDINGS_TRACKER_GUIDE.md](FINDINGS_TRACKER_GUIDE.md) - Detailed usage guide
- **Copilot Instructions**: [.github/copilot-instructions.md](.github/copilot-instructions.md) - Development guidelines

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues or questions, please open an issue in the repository.

For detailed Findings Tracker usage and troubleshooting, see [FINDINGS_TRACKER_GUIDE.md](FINDINGS_TRACKER_GUIDE.md).
