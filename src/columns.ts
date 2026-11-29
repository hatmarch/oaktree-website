// Column names in the Google Sheet "Event Data PoC" and what each one holds.
// The worker maps sheet columns to these keys by header name (case-insensitive),
// so column order does not matter — but the header text must match exactly.
// Unknown headers are ignored; missing required columns abort with a clear error.
export const COLUMNS = {
  category: 'Category',        // e.g. "What's On This Week" / "Upcoming Events" — grouping label for the event
  title: 'Title',              // Event name shown on the site (required)
  dateRange: 'Date/Range',     // Human-readable dates, e.g. "Every Sunday" or "Aug - Nov 2027"
  timeDetails: 'Time/Details', // Time or location details, e.g. "10:30 AM" or "Fridays 7:00pm"
  summary: 'Summary',          // Short description shown on the site
  actionType: 'Action Type',   // Machine-readable type of the CTA, e.g. "zoom" / "link"
  actionLabel: 'Action Label', // Button/link text, e.g. "Join via Zoom"
  actionUrl: 'Action URL',     // Link target for the CTA (may be an anchor like "#zoom")
  status: 'Status',            // Lifecycle state; only rows with "published" are served (required)
} as const;

export type ColumnKey = keyof typeof COLUMNS;

// Columns the worker cannot function without. Everything else is optional and ignored if absent.
export const REQUIRED_COLUMNS: ColumnKey[] = ['title', 'status'];
