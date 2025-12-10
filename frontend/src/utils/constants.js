// export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';
export const API_BASE_URL = "http://localhost:8000/api";
export const ISSUE_STATUS = {
    open: 'Open',
    in_progress: 'In Progress',
    review: 'Review',
    resolved: 'Resolved',
    closed: 'Closed',
};

export const ISSUE_STATUS_COLORS = {
    open: 'bg-red-100 text-red-800',
    in_progress: 'bg-blue-100 text-blue-800',
    review: 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800',
};

export const ISSUE_PRIORITY = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
};

export const ISSUE_PRIORITY_COLORS = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
};
export const NAV_ITEMS = [
    { text: 'Dashboard', path: '/', icon: 'Dashboard' },
    { text: 'Projects', path: '/projects', icon: 'Folder' },
    { text: 'Issues', path: '/issues', icon: 'BugReport' },
    { text: 'Profile', path: '/profile', icon: 'Person' },
]