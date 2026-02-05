# ThreatModel AI - Complete Feature Map

## Application Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     ThreatModel AI Application                       │
│                        (Next.js 16.1.4)                             │
└─────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│                         Navigation (Header)                             │
├────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  [Shield] ThreatModel AI        [STRIDE Definitions] [Findings Tracker] │
│                                                                          │
└────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                    Three Main Application Pages                          │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  1. MAIN THREAT MODEL GENERATOR (/)                                      │
│     ├─ Input: Business case description                                  │
│     ├─ File upload: PDF, TXT, DOC, DOCX                                 │
│     ├─ Processing: OpenAI API or mock fallback                          │
│     ├─ Output: Threats with STRIDE categorization                       │
│     ├─ Features:                                                         │
│     │  ├─ Threat Generation                                             │
│     │  ├─ Real-time Analytics (pie charts, bar charts)                  │
│     │  ├─ Recommendations                                               │
│     │  └─ Auto-population to Findings Tracker                           │
│     └─ Actions: Generate Threats, View Definitions, Open Tracker        │
│                                                                            │
│  2. FINDINGS TRACKER (/findings-tracker)                                 │
│     ├─ Input: Automatically populated from generated threats             │
│     ├─ Display: Table view with filters                                 │
│     ├─ Columns: Finding | Category | Status | Risk | Recommendation |  │
│     │           Assigned To | Due Date | Actions                        │
│     ├─ Features:                                                         │
│     │  ├─ Status Workflow (Open → In Progress → Resolved)               │
│     │  ├─ Filtering (by status and category)                            │
│     │  ├─ Inline Editing (assignment, due dates)                        │
│     │  ├─ Deletion                                                      │
│     │  ├─ Summary Statistics                                            │
│     │  └─ Color-coded Status & Risk Indicators                          │
│     └─ Actions: Edit, Delete, Change Status, Filter                     │
│                                                                            │
│  3. STRIDE DEFINITIONS (/stride-definitions)                             │
│     ├─ Content: Educational reference                                   │
│     ├─ Categories: All 6 STRIDE categories                              │
│     ├─ For Each Category:                                               │
│     │  ├─ Definition                                                    │
│     │  ├─ Real-world Examples                                           │
│     │  ├─ Mitigation Strategies                                         │
│     │  └─ Security Controls                                             │
│     └─ Actions: Read, Reference, Back to Main                           │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                         API Endpoints                                    │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  POST /api/threats                                                        │
│  ├─ Request:  { businessCase: string, threatCount: number }             │
│  └─ Response: { threats[], summary, recommendations[] }                 │
│                                                                            │
│  POST /api/upload                                                        │
│  ├─ Request:  multipart/form-data (file)                                │
│  └─ Response: { success, filePath, fileName }                           │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                    State Management (Zustand)                             │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  useFindingsStore                                                         │
│  ├─ State:                                                               │
│  │  ├─ findings: Finding[]                                              │
│  │  └─ (auto-subscriptions for UI updates)                              │
│  ├─ Methods:                                                             │
│  │  ├─ addFinding(finding: Finding)                                     │
│  │  ├─ addFindings(threats: Threat[])  // auto-deduplicates            │
│  │  ├─ updateFinding(id: string, updates: Partial<Finding>)           │
│  │  ├─ updateFindingStatus(id: string, status: FindingStatus)         │
│  │  ├─ removeFinding(id: string)                                       │
│  │  ├─ getFindingsByStatus(status: FindingStatus)                      │
│  │  └─ getFindingsByCategory(category: string)                         │
│  └─ Location: src/lib/store/findings-store.ts                          │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                      Data Flow Diagram                                   │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   USER INPUT (Business Case Text/File)                                   │
│        ↓                                                                   │
│   POST /api/threats                                                      │
│        ↓                                                                   │
│   OpenAI API (GPT-4o-mini) OR Mock Generator                            │
│        ↓                                                                   │
│   Threat Array with Risk Scores & Mitigations                           │
│        ↓                                                                   │
│   useFindingsStore.addFindings(threats)                                 │
│        ↓                                                                   │
│   Zustand Store (In-Memory State)                                       │
│        ↓                                                                   │
│   React Components Subscribe & Re-render                                │
│        ├─ ThreatList (Main Page)                                        │
│        ├─ ThreatAnalytics (Charts)                                      │
│        ├─ Recommendations (Suggestions)                                 │
│        └─ FindingsTracker (Table View)                                  │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                  STRIDE Categories Reference                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  S - Spoofing            Falsifying or misrepresenting identity          │
│  T - Tampering           Unauthorized modification of data/code          │
│  R - Repudiation         Denying responsibility for actions              │
│  I - Information Disc.   Unauthorized access to sensitive information    │
│  D - Denial of Service   Exhausting resources to prevent access          │
│  E - Elevation of Priv.  Unauthorized escalation of privileges           │
│                                                                            │
│  ► Full details available at /stride-definitions                         │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                  Findings Status Workflow                                 │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│       OPEN              IN PROGRESS            RESOLVED                  │
│        │                    │                      │                     │
│    ┌───┴─────┐          ┌───┴────┐          ┌──────┴───┐               │
│    │ Newly    │  ────→  │  Being  │  ────→  │ Threat   │               │
│    │ Identified│         │ Mitigated│        │ Mitigated │               │
│    └──────────┘          └─────────┘         └──────────┘               │
│      (Red)                (Blue)               (Green)                   │
│                                                                            │
│  ✓ Can transition in either direction                                   │
│  ✓ Dropdown selector in Findings Tracker                                │
│  ✓ Auto-timestamps on status change                                     │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│                   Risk Scoring (0-10 Scale)                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   Risk Score = (Impact × Likelihood) / 2                                │
│                                                                            │
│   Impact Levels        Likelihood Levels                                 │
│   ├─ High   = 3       ├─ High   = 3                                    │
│   ├─ Medium = 2       ├─ Medium = 2                                    │
│   └─ Low    = 1       └─ Low    = 1                                    │
│                                                                            │
│   Color Coding:        Status Indicators:                               │
│   ├─ 8-10: Red        ├─ Open:       🔴 Red badge                      │
│   ├─ 6-7:  Orange     ├─ In Progress: 🔵 Blue badge                    │
│   ├─ 3-5:  Yellow     └─ Resolved:    🟢 Green badge                   │
│   └─ 0-2:  Green                                                        │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘
```

## File Structure

```
threatmodel-service/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── threats/
│   │   │   │   └── route.ts             # Threat generation endpoint
│   │   │   └── upload/
│   │   │       └── route.ts             # File upload endpoint
│   │   ├── findings-tracker/
│   │   │   └── page.tsx                 # Findings management UI
│   │   ├── stride-definitions/
│   │   │   └── page.tsx                 # Educational reference
│   │   ├── layout.tsx                   # Root layout
│   │   ├── page.tsx                     # Main threat model page
│   │   └── globals.css                  # Global styles
│   ├── components/
│   │   ├── file-upload.tsx              # File upload component
│   │   └── threat-analysis/
│   │       ├── threat-list.tsx          # Threat cards
│   │       ├── threat-analytics.tsx     # Charts & visualizations
│   │       └── recommendations.tsx      # AI recommendations
│   └── lib/
│       ├── ai/
│       │   └── ai-generator.ts          # OpenAI integration
│       ├── models/
│       │   └── types.ts                 # TypeScript definitions
│       ├── stride/
│       │   └── stride-utils.ts          # STRIDE utilities
│       └── store/
│           └── findings-store.ts        # Zustand store
├── public/
│   └── uploads/                         # File storage
├── README_THREATMODEL.md                # Main documentation
├── FINDINGS_TRACKER_GUIDE.md            # Detailed guide
└── FINDINGS_TRACKER_IMPLEMENTATION.md   # Implementation summary
```

## Component Interaction Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Page Layer (Next.js)                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Layout Component (layout.tsx)                                      │
│  └─ Provides: Navigation, Header, Global Styles                    │
│                                                                      │
│  ├─ Main Page (page.tsx)                                            │
│  │  ├─ FileUpload Component                                         │
│  │  ├─ ThreatList Component                                         │
│  │  │  └─ Uses: useFindingsStore().addFindings()                   │
│  │  ├─ ThreatAnalytics Component                                    │
│  │  └─ Recommendations Component                                    │
│  │                                                                   │
│  ├─ Findings Tracker Page (findings-tracker/page.tsx)              │
│  │  ├─ Filters Section                                              │
│  │  ├─ Summary Statistics                                           │
│  │  └─ Findings Table                                               │
│  │     ├─ Status Dropdown (updateFindingStatus)                    │
│  │     ├─ Edit Inline (updateFinding)                              │
│  │     └─ Delete Button (removeFinding)                            │
│  │                                                                   │
│  └─ STRIDE Definitions Page (stride-definitions/page.tsx)          │
│     └─ Static Content (Educational Reference)                      │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js Routes)                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  POST /api/threats                                                  │
│  └─ Calls: generateThreatsWithOpenAI() or generateMockThreats()    │
│     ├─ Generates risk scores                                        │
│     └─ Returns: { threats, summary, recommendations }               │
│                                                                      │
│  POST /api/upload                                                   │
│  └─ Saves file to public/uploads/                                   │
│     └─ Returns: { filePath, fileName }                              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                   Business Logic Layer (lib/)                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  AI Generation (ai-generator.ts)                                    │
│  ├─ generateThreatsWithOpenAI()   [Production]                      │
│  └─ generateMockThreats()         [Fallback]                        │
│                                                                      │
│  STRIDE Utilities (stride-utils.ts)                                 │
│  ├─ calculateRiskScore()                                            │
│  ├─ getRiskLevel()                                                  │
│  ├─ groupThreatsByCategory()                                        │
│  └─ calculateStatistics()                                           │
│                                                                      │
│  State Management (store/findings-store.ts)                         │
│  └─ useFindingsStore()                                              │
│     ├─ findings: Finding[]                                          │
│     ├─ addFinding()                                                 │
│     ├─ updateFinding()                                              │
│     ├─ removeFinding()                                              │
│     └─ Filter & Query Methods                                       │
│                                                                      │
│  Type Definitions (models/types.ts)                                 │
│  ├─ Threat                                                          │
│  ├─ Finding                                                         │
│  └─ FindingStatus                                                   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Usage Workflow

```
Step 1: User Opens Application
        └─ Sees: Main Threat Model Generator page

Step 2: User Enters Business Case
        └─ Input: Description or uploaded file

Step 3: User Clicks "Generate Threat Model"
        └─ API Call: POST /api/threats
        └─ Returns: Threats with STRIDE categories & risk scores

Step 4: Threats Auto-Populate Findings Tracker
        └─ Store: useFindingsStore.addFindings(threats)
        └─ State: In-memory Zustand store

Step 5: User Views Results on Main Page
        ├─ Threats: ThreatList Component
        ├─ Charts: ThreatAnalytics Component
        └─ Tips: Recommendations Component

Step 6: User Opens Findings Tracker
        └─ Navigation: Click "Findings Tracker" button
        └─ View: All threats in table format

Step 7: User Manages Findings
        ├─ Filter: By status or category
        ├─ Update: Change status (Open → In Progress → Resolved)
        ├─ Assign: Set team member responsible
        ├─ Schedule: Set due date for remediation
        └─ Delete: Remove findings as needed

Step 8: User Completes Remediation
        └─ Status: Mark as Resolved
        └─ Track: Monitor progress in dashboard

Step 9: User References STRIDE Definitions
        └─ Learn: Details about specific threat categories
        └─ Mitigate: Review control recommendations
```

## Technology Stack

```
Frontend
├─ Next.js 16.1.4           Application framework (App Router)
├─ React 18                 UI library
├─ TypeScript               Type safety
├─ Tailwind CSS             Styling (utility-first)
├─ Lucide React             Icons (20+ icons used)
├─ Recharts                 Data visualization (pie, bar charts)
├─ React Hot Toast          User notifications
└─ Zustand                  State management

Backend/API
├─ Next.js API Routes       Serverless endpoints
├─ OpenAI API               AI threat generation (gpt-4o-mini)
└─ Node.js fs Module        File operations

Development
├─ TypeScript Compiler      Type checking
├─ ESLint                   Code quality
├─ Turbopack                Fast rebuilds
└─ npm                      Package management

Deployment
├─ Vercel                   Recommended (Next.js native)
└─ Node.js 18+              Self-hosted option
```

## Key Metrics

```
Code Statistics
├─ Main Page:              ~194 lines (TypeScript + React)
├─ Findings Tracker:       ~343 lines (TypeScript + React)
├─ Findings Store:         ~130 lines (TypeScript Zustand)
├─ AI Generator:           ~180 lines (TypeScript + API)
├─ STRIDE Utils:           ~120 lines (TypeScript utilities)
├─ STRIDE Definitions:     ~400 lines (TypeScript + React)
└─ Total Application:      ~1,500+ lines

Documentation
├─ README:                 ~272 lines
├─ Findings Guide:         ~400 lines
├─ Implementation:         ~350 lines
└─ Feature Map:            ~400 lines
└─ Total Documentation:    ~1,400+ lines

API Endpoints
├─ Public Routes:          3 (/api/threats, /api/upload)
├─ Application Pages:      3 (/, /findings-tracker, /stride-definitions)
└─ Total Routes:           6

Component Count
├─ Pages:                  3
├─ Feature Components:     4
├─ Sub-components:         6
└─ Total Components:       ~13

Features Implemented
├─ Threat Generation:      ✅ OpenAI + Mock fallback
├─ File Upload:            ✅ PDF, TXT, DOC, DOCX
├─ Risk Analytics:         ✅ Charts & visualizations
├─ STRIDE Framework:       ✅ All 6 categories
├─ Findings Tracker:       ✅ Full CRUD operations
├─ Status Workflow:        ✅ Open → In Progress → Resolved
├─ Filtering:              ✅ By status and category
├─ Inline Editing:         ✅ Assignment and due dates
├─ Educational Content:    ✅ STRIDE definitions
└─ Responsive Design:      ✅ Mobile-friendly
```

---

**Last Updated**: January 2025  
**Version**: 1.0  
**Status**: Production Ready ✅
