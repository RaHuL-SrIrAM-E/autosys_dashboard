# Wells Fargo ETL Job Monitoring Dashboard

A professional, production-ready ETL Job Monitoring Dashboard with Wells Fargo branding and comprehensive job monitoring capabilities.

## Features

### Dashboard Components

1. **Header Section**
   - Wells Fargo logo and branding
   - Live clock display
   - Auto-refresh toggle (30-second intervals)
   - Last refresh timestamp
   - User profile icon

2. **Summary Cards**
   - Total Jobs count with trend
   - Running Jobs with real-time status
   - Successful Jobs count
   - Failed Jobs alert
   - Error/Warning Jobs indicator
   - Each card includes:
     - Large metric display
     - Percentage change vs yesterday
     - Mini sparkline trend graph (last 7 days)

3. **Interactive Job Table**
   - Sortable columns (Name, Type, Environment, Status, Start Time, Duration)
   - Advanced filtering (Status, Job Type, Environment)
   - Search functionality
   - Pagination (10/25/50 entries per page)
   - Color-coded status indicators
   - Progress bars for running jobs
   - Quick actions (View Logs, Retry)

4. **Job Execution Timeline**
   - Gantt-style visualization
   - Last 24 hours view
   - Color-coded by job status
   - Hoverable tooltips with job details

5. **Status Distribution Chart**
   - Donut chart with status breakdown
   - Percentage and count display
   - Success rate indicator

6. **Recent Activity Feed**
   - Real-time job status changes
   - Last 10 events
   - Status transition indicators
   - Auto-scrolling

7. **Alerts & Notifications Panel**
   - SLA violations (>2 hours)
   - Repeated failures (3+ times)
   - Critical errors
   - Clickable alerts for details

8. **Charts Section**
   - Success Rate Trend (last 30 days)
   - Jobs by Type breakdown (AutoSys vs IDMC)

9. **Job Detail Modal**
   - Overview tab: Job details, metadata, execution info
   - Logs tab: Syntax-highlighted log viewer with error highlighting
   - History tab: Last 20 executions
   - Dependencies tab: Upstream/downstream job graph
   - Actions: Retry, Stop, Export Logs

### Technical Features

- **Auto-refresh**: Configurable 30-second auto-refresh
- **Responsive Design**: Mobile-friendly layout
- **Smooth Animations**: Transitions and loading states
- **Toast Notifications**: User action feedback
- **Mock Data**: 50+ realistic sample jobs
- **TypeScript**: Full type safety
- **Modern Stack**: React 18, Vite, Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.tsx
│   ├── SummaryCards.tsx
│   ├── JobTable.tsx
│   ├── JobTimeline.tsx
│   ├── StatusDistribution.tsx
│   ├── ActivityFeed.tsx
│   ├── AlertsPanel.tsx
│   ├── ChartsSection.tsx
│   ├── JobDetailModal.tsx
│   └── Toast.tsx
├── services/           # API and data services
│   ├── api.ts          # API client (with placeholder endpoints)
│   └── mockData.ts     # Mock data generator
├── types/              # TypeScript type definitions
│   └── index.ts
├── App.tsx             # Main application component
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## API Integration

The dashboard includes placeholder API endpoints in `src/services/api.ts`. To connect to real APIs, update the endpoints:

```typescript
// Replace mock implementations with actual API calls:
// const API_BASE = '/api/v1';
// GET /jobs - Fetch all jobs
// GET /jobs/:id - Fetch job details
// GET /jobs/:id/logs - Fetch job logs
// POST /jobs/:id/retry - Retry failed job
```

## Wells Fargo Branding

The dashboard uses Wells Fargo's official colors:
- **Primary Red**: `#D71E28`
- **Gold/Yellow**: `#FFCD41` (warnings)
- **Green**: `#008C15` (success)
- **Dark Red**: `#B01E26`

## Customization

### Colors
Edit `tailwind.config.js` to modify the color scheme.

### Refresh Interval
Change the auto-refresh interval in `App.tsx`:
```typescript
setInterval(() => {
  fetchData();
}, 30000); // Change 30000 to desired milliseconds
```

### Mock Data
Modify `src/services/mockData.ts` to customize the generated mock data.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is for internal use only.

