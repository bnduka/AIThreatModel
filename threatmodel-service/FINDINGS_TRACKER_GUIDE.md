# Findings Tracker - User & Developer Guide

## Overview

The Findings Tracker is a dedicated page within the ThreatModel AI application that allows users to manage and track security threats throughout their lifecycle. Threats generated from the threat model automatically populate the tracker, where they can be assigned, scheduled, and transitioned through status stages.

## Features

### 1. **Automatic Threat Population**
- When you generate a threat model on the main page, all identified threats are automatically added to the Findings Tracker
- No manual data entry required - seamless integration

### 2. **Status Workflow**
Threats progress through three status stages:
- **Open** - Newly identified threat requiring action (red badge)
- **In Progress** - Currently being addressed/mitigated (blue badge)
- **Resolved** - Threat has been successfully mitigated (green badge)

### 3. **Threat Management**
Each finding in the tracker displays:
- **Finding**: Threat title (clickable for details)
- **Category**: STRIDE classification (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)
- **Status**: Current workflow stage with visual indicator
- **Risk**: Risk score (0-10) with color coding:
  - Red: Critical (8-10)
  - Orange: High (6-7)
  - Yellow: Medium (3-5)
  - Green: Low (0-2)
- **Recommendation**: Suggested mitigation strategy
- **Assigned To**: Team member responsible for remediation
- **Due Date**: Target completion date for mitigation

### 4. **Filtering & Filtering**
Filter findings by:
- **Status Filter**: View only Open, In Progress, or Resolved findings
- **Category Filter**: Focus on specific STRIDE categories
- Combine filters to view targeted subsets of findings

### 5. **Summary Statistics**
Dashboard shows:
- Total findings count
- Breakdown by status (Open, In Progress, Resolved)
- Count by STRIDE category

### 6. **Inline Editing**
Edit directly in the table:
- Click the edit icon to modify assignment and due date
- Changes save immediately to the findings store

### 7. **Status Transitions**
Change finding status via dropdown selector without leaving the table view

### 8. **Deletion**
Remove findings from tracking using the trash icon (with confirmation)

## How to Use

### Generate & Track Threats

1. **Go to Main Page** (ThreatModel AI home)
2. **Enter Business Case**: Describe your system/application in the textarea
3. **Generate Threat Model**: Click "Generate Threat Model" button
4. **Threats Auto-Populate**: All identified threats appear in Findings Tracker
5. **Open Findings Tracker**: Click "Findings Tracker" button in header to view all tracked items

### Manage Findings

1. **Filter Results**:
   - Use Status dropdown to show only Open/In Progress/Resolved findings
   - Use Category dropdown to focus on specific STRIDE categories
   - Combine filters for targeted view

2. **Update Status**:
   - Click the Status dropdown for any finding
   - Select new status (Open → In Progress → Resolved)
   - Toast notification confirms the change

3. **Assign & Schedule**:
   - Click the edit icon (pencil) in the Actions column
   - Enter team member name in "Assigned To" field
   - Enter target completion date in "Due Date" field
   - Click save to update

4. **Remove Finding**:
   - Click the delete icon (trash) in Actions column
   - Finding is removed from tracking

### View Risk & Recommendations

- **Risk Score**: Displayed with color-coded background
- **Recommendation**: Shows suggested mitigation for each threat
- **Risk Level**: Click threat title to see full threat details and mitigation strategies

## Technical Details

### State Management

Findings are managed using **Zustand**, a lightweight state management library that provides:
- Persistent state across component renders
- Easy CRUD operations for findings
- Automatic subscribers for UI updates
- No external dependencies beyond React

### Store Location
`src/lib/store/findings-store.ts`

### Available Methods

```typescript
// Add a single finding
addFinding(finding: Finding): void

// Add multiple findings at once (auto-deduplicates)
addFindings(threats: Threat[]): void

// Update entire finding object
updateFinding(id: string, updates: Partial<Finding>): void

// Change finding status
updateFindingStatus(id: string, status: FindingStatus): void

// Remove finding from tracker
removeFinding(id: string): void

// Query findings by status
getFindingsByStatus(status: FindingStatus): Finding[]

// Query findings by category
getFindingsByCategory(category: string): Finding[]
```

### Data Models

```typescript
// Finding (stored in tracker)
interface Finding {
  id: string;              // Unique identifier
  threat: Threat;          // Full threat data
  status: FindingStatus;   // Open | In Progress | Resolved
  assignedTo?: string;     // Team member name
  dueDate?: string;        // YYYY-MM-DD format
  notes?: string;          // Additional notes
  createdAt: Date;         // Auto-timestamp
  updatedAt: Date;         // Auto-timestamp
}

// Threat (from threat generation)
interface Threat {
  id: string;
  category: string;        // STRIDE category
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  likelihood: 'High' | 'Medium' | 'Low';
  riskScore: number;       // 0-10
  mitigation: string;
  controls?: string[];
}
```

### Component Location
`src/app/findings-tracker/page.tsx`

## Integration with Main App

The main page (`src/app/page.tsx`) automatically integrates with the findings tracker:

```typescript
const { addFindings } = useFindingsStore();

// When threats are generated successfully:
addFindings(data.threats);
```

This ensures that:
- All generated threats are immediately added to the tracker
- Users can see findings in the tracker without manual transfer
- Tracker state persists across page navigation

## Navigation

Access the Findings Tracker from:
1. **Header Button**: Click "Findings Tracker" green button in main page header
2. **Direct URL**: Navigate to `/findings-tracker`
3. **From Findings Tracker**: Use "Back to Threat Model" link to return to main page

## Best Practices

### For Security Teams

1. **Regular Review**: Check tracker daily for new Open findings
2. **Assignment**: Immediately assign findings to responsible parties
3. **Due Dates**: Set realistic timelines for remediation (days/weeks based on risk)
4. **Status Tracking**: Update status as work progresses
5. **Documentation**: Use notes field for context and progress updates

### For Risk Management

1. **Risk Reduction**: Monitor risk scores as findings are resolved
2. **Trend Analysis**: Review which categories have most findings
3. **Resource Planning**: Track open items to understand team workload
4. **Metrics**: Use status breakdown for reporting (open vs. resolved)

## Limitations & Future Enhancements

### Current Limitations
- Findings stored in client-side memory (lost on page refresh)
- No database persistence
- No multi-user assignment with notifications
- No audit logging of status changes

### Planned Enhancements
- [ ] Database persistence (PostgreSQL, MongoDB)
- [ ] Assign to team members with notifications
- [ ] Bulk status updates
- [ ] Export to CSV/PDF reports
- [ ] SLA tracking and alerts
- [ ] Audit log of all changes
- [ ] Risk trend charts over time
- [ ] Automated recommendations based on category
- [ ] Integration with issue tracking systems (Jira, GitHub Issues)
- [ ] Real-time collaboration features

## Troubleshooting

### Findings Don't Appear After Generation
- Ensure you clicked "Generate Threat Model" button
- Check that the business case field has content
- Browser console may show API errors (check with F12 DevTools)

### Findings Disappear on Page Refresh
- This is expected - store is currently in-memory only
- Database persistence is a planned enhancement

### Status Update Not Working
- Ensure dropdown value changed (no duplicate selections)
- Check browser console for JavaScript errors
- Try refreshing the page and trying again

### Can't Edit Assignment or Due Date
- Click the edit (pencil) icon to enter edit mode
- Field will become editable
- Click save (checkmark) to confirm changes
- Toast notification confirms successful update

## Support

For issues or feature requests:
1. Check this guide's Troubleshooting section
2. Review browser console for error messages (F12 → Console)
3. Create an issue in the repository with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Browser and OS information
   - Screenshots/recordings if applicable

## API Reference

### Generate Threats Endpoint

**POST** `/api/threats`

```json
Request:
{
  "businessCase": "Description of system/feature",
  "threatCount": 10
}

Response:
{
  "threats": [
    {
      "id": "threat-123",
      "category": "Spoofing",
      "title": "User Identity Spoofing",
      "description": "...",
      "impact": "High",
      "likelihood": "Medium",
      "riskScore": 7,
      "mitigation": "Implement multi-factor authentication..."
    }
  ],
  "summary": "Overall threat analysis summary",
  "recommendations": ["Implement MFA", "Security audit required"]
}
```

### Upload Document Endpoint

**POST** `/api/upload`

```
Request: multipart/form-data with file
Response:
{
  "success": true,
  "filePath": "/uploads/timestamp-filename.pdf",
  "fileName": "filename.pdf"
}
```

---

**Last Updated**: January 2025  
**Version**: 1.0  
**Status**: Production Ready
