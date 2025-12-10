import React, { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import {
    Folder,
    AlertCircle,
    CheckCircle,
    Clock,
    Users,
    TrendingUp,
} from 'lucide-react';
import api from '../../api/axios';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import { formatDate } from '../../utils/helpers';
import { ISSUE_STATUS_COLORS, ISSUE_PRIORITY_COLORS } from '../../utils/constants';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/dashboard/');
            setDashboardData(response.data);
            setError('');
        } catch (err) {
            setError('Failed to load dashboard data');
            console.error('Dashboard error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorAlert error={error} />;

    const {
        projects_count = 0,
        issues_count = 0,
        status_counts = {},
        priority_counts = {},
        recent_issues = []
    } = dashboardData || {};

    const stats = [
        {
            title: 'Total Projects',
            value: projects_count,
            icon: <Folder className="h-8 w-8 text-blue-500" />,
            color: 'bg-blue-50',
            change: '+12%',
        },
        {
            title: 'Active Issues',
            value: issues_count - (status_counts.Resolved || 0) - (status_counts.Closed || 0),
            icon: <AlertCircle className="h-8 w-8 text-red-500" />,
            color: 'bg-red-50',
            change: '-5%',
        },
        {
            title: 'Resolved Issues',
            value: status_counts.Resolved || 0,
            icon: <CheckCircle className="h-8 w-8 text-green-500" />,
            color: 'bg-green-50',
            change: '+18%',
        },
        {
            title: 'Team Members',
            value: 12, // This would come from API in real app
            icon: <Users className="h-8 w-8 text-purple-500" />,
            color: 'bg-purple-50',
            change: '+3',
        },
    ];

    // Prepare data for charts
    const statusData = Object.entries(status_counts).map(([status, count]) => ({
        name: status,
        value: count,
    }));

    const priorityData = Object.entries(priority_counts).map(([priority, count]) => ({
        name: priority,
        value: count,
    }));

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600">Welcome back! Here's what's happening with your projects.</p>
                </div>
                <div className="flex space-x-3">
                    <button className="btn-secondary">Export Report</button>
                    <button className="btn-primary">+ New Issue</button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                    <div key={index} className="card p-6">
                        <div className="flex items-center justify-between">
                            <div className={`p-3 rounded-lg ${stat.color}`}>
                                {stat.icon}
                            </div>
                            <div className={`text-sm font-medium ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                {stat.change}
                            </div>
                        </div>
                        <div className="mt-4">
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                            <p className="text-sm text-gray-500">{stat.title}</p>
                        </div>
                        <div className="mt-4 flex items-center text-sm text-gray-500">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span>From last month</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Issues by Status */}
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues by Status</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Issues by Priority */}
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues by Priority</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={priorityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" stroke="#6b7280" />
                                <YAxis stroke="#6b7280" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '0.5rem',
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Issues */}
            <div className="card">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Issues</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Issue
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Project
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Priority
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Created
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recent_issues.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        No recent issues
                                    </td>
                                </tr>
                            ) : (
                                recent_issues.map((issue) => (
                                    <tr
                                        key={issue.id}
                                        className="hover:bg-gray-50 cursor-pointer"
                                        onClick={() => window.location.href = `/issues/${issue.id}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{issue.title}</div>
                                            <div className="text-sm text-gray-500 truncate max-w-xs">
                                                {issue.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{issue.project_name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${ISSUE_STATUS_COLORS[issue.status]}`}>
                                                {issue.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${ISSUE_PRIORITY_COLORS[issue.priority]}`}>
                                                {issue.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(issue.created_at)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {recent_issues.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-200">
                        <a
                            href="/issues"
                            className="text-sm font-medium text-primary-600 hover:text-primary-500"
                        >
                            View all issues →
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;