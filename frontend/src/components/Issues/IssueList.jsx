import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    AlertCircle,
    CheckCircle,
    Clock,
    Flag,
    User,
    Calendar,
    SortAsc,
    Download,
    RefreshCw
} from 'lucide-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../api/axios';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import SuccessAlert from '../Common/SuccessAlert';
import ConfirmDialog from '../Common/ConfirmDialog';
import {
    formatDate,
    getStatusLabel,
    getPriorityLabel
} from '../../utils/helpers';
import {
    ISSUE_STATUS,
    ISSUE_PRIORITY,
    ISSUE_STATUS_COLORS,
    ISSUE_PRIORITY_COLORS
} from '../../utils/constants';

const IssueList = () => {
    const [issues, setIssues] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        priority: '',
        project: '',
        assigned_to: '',
    });
    const [sortField, setSortField] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('desc');

    // Fetch data on component mount
    useEffect(() => {
        fetchIssues();
        fetchProjects();
        fetchUsers();
    }, [filters, sortField, sortOrder]);

    const fetchIssues = async () => {
        try {
            setLoading(true);

            // Build query params
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.status) params.append('status', filters.status);
            if (filters.priority) params.append('priority', filters.priority);
            if (filters.project) params.append('project', filters.project);
            if (filters.assigned_to) params.append('assigned_to', filters.assigned_to);
            params.append('ordering', sortOrder === 'desc' ? `-${sortField}` : sortField);

            const response = await api.get(`/issues/?${params.toString()}`);
            setIssues(response.data.results || response.data);
            setError('');
        } catch (err) {
            setError('Failed to load issues');
            console.error('Issues error:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            setLoadingProjects(true);
            const response = await api.get('/projects/');
            setProjects(response.data.results || response.data);
        } catch (err) {
            console.error('Projects error:', err);
        } finally {
            setLoadingProjects(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users/');
            setUsers(response.data.results || response.data);
        } catch (err) {
            console.error('Users error:', err);
        }
    };

    // Create issue validation schema
    const issueSchema = yup.object({
        title: yup.string().required('Title is required').min(3, 'Title must be at least 3 characters'),
        description: yup.string().required('Description is required'),
        project: yup.string().required('Project is required'),
        status: yup.string().required('Status is required'),
        priority: yup.string().required('Priority is required'),
        assigned_to: yup.string().nullable(),
    });

    // Create issue form
    const createFormik = useFormik({
        initialValues: {
            title: '',
            description: '',
            project: '',
            status: 'open',
            priority: 'medium',
            assigned_to: '',
        },
        validationSchema: issueSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                await api.post('/issues/', values);
                setSuccess('Issue created successfully!');
                setShowCreateModal(false);
                resetForm();
                fetchIssues();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to create issue');
            }
        },
    });

    // Edit issue form
    const editFormik = useFormik({
        initialValues: {
            title: selectedIssue?.title || '',
            description: selectedIssue?.description || '',
            project: selectedIssue?.project?.id || '',
            status: selectedIssue?.status || 'open',
            priority: selectedIssue?.priority || 'medium',
            assigned_to: selectedIssue?.assigned_to?.id || '',
        },
        validationSchema: issueSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                await api.put(`/issues/${selectedIssue.id}/`, values);
                setSuccess('Issue updated successfully!');
                setShowEditModal(false);
                setSelectedIssue(null);
                fetchIssues();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to update issue');
            }
        },
    });

    // Handle issue deletion
    const handleDeleteIssue = async () => {
        try {
            await api.delete(`/issues/${selectedIssue.id}/`);
            setSuccess('Issue deleted successfully!');
            setShowDeleteModal(false);
            setSelectedIssue(null);
            fetchIssues();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete issue');
        }
    };

    // Handle filter changes
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Clear all filters
    const clearFilters = () => {
        setFilters({
            search: '',
            status: '',
            priority: '',
            project: '',
            assigned_to: '',
        });
    };

    // Handle sort
    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    // Get sort icon
    const getSortIcon = (field) => {
        if (sortField !== field) return null;
        return sortOrder === 'asc' ? '↑' : '↓';
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case 'open': return <AlertCircle className="h-4 w-4" />;
            case 'in_progress': return <Clock className="h-4 w-4" />;
            case 'review': return <Eye className="h-4 w-4" />;
            case 'resolved': return <CheckCircle className="h-4 w-4" />;
            case 'closed': return <CheckCircle className="h-4 w-4" />;
            default: return <AlertCircle className="h-4 w-4" />;
        }
    };

    // Get priority icon
    const getPriorityIcon = (priority) => {
        return <Flag className="h-4 w-4" />;
    };

    if (loading && loadingProjects) return <LoadingSpinner />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Issues</h1>
                    <p className="text-gray-600">Track and manage all reported issues</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => fetchIssues()}
                        className="btn-secondary flex items-center gap-2"
                        title="Refresh"
                    >
                        <RefreshCw className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus className="h-5 w-5" />
                        New Issue
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {error && <ErrorAlert error={error} onClose={() => setError('')} />}
            {success && <SuccessAlert message={success} onClose={() => setSuccess('')} />}

            {/* Search and Filter Bar */}
            <div className="card p-4">
                <div className="flex flex-col gap-4">
                    {/* Search Bar */}
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search issues by title or description..."
                                className="input pl-10"
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="btn-secondary flex items-center gap-2"
                        >
                            <Filter className="h-5 w-5" />
                            Filters {Object.values(filters).filter(f => f).length > 0 &&
                                `(${Object.values(filters).filter(f => f).length})`
                            }
                        </button>
                    </div>

                    {/* Filter Panel */}
                    {showFilters && (
                        <div className="border-t border-gray-200 pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* Status Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Status
                                    </label>
                                    <select
                                        className="input"
                                        value={filters.status}
                                        onChange={(e) => handleFilterChange('status', e.target.value)}
                                    >
                                        <option value="">All Status</option>
                                        {Object.entries(ISSUE_STATUS).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Priority Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Priority
                                    </label>
                                    <select
                                        className="input"
                                        value={filters.priority}
                                        onChange={(e) => handleFilterChange('priority', e.target.value)}
                                    >
                                        <option value="">All Priorities</option>
                                        {Object.entries(ISSUE_PRIORITY).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Project Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Project
                                    </label>
                                    <select
                                        className="input"
                                        value={filters.project}
                                        onChange={(e) => handleFilterChange('project', e.target.value)}
                                        disabled={loadingProjects}
                                    >
                                        <option value="">All Projects</option>
                                        {projects.map((project) => (
                                            <option key={project.id} value={project.id}>
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Assignee Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Assignee
                                    </label>
                                    <select
                                        className="input"
                                        value={filters.assigned_to}
                                        onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
                                    >
                                        <option value="">All Assignees</option>
                                        <option value="unassigned">Unassigned</option>
                                        {users.map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.username}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Filter Actions */}
                            <div className="flex justify-between items-center mt-4">
                                <button
                                    onClick={clearFilters}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                >
                                    Clear all filters
                                </button>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowFilters(false)}
                                        className="btn-secondary"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Issues Table */}
            <div className="card overflow-hidden">
                {issues.length === 0 ? (
                    <div className="p-12 text-center">
                        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No issues found</h3>
                        <p className="text-gray-500 mb-6">
                            {filters.search || Object.values(filters).some(f => f)
                                ? 'Try adjusting your filters'
                                : 'Get started by creating your first issue'
                            }
                        </p>
                        {!filters.search && !Object.values(filters).some(f => f) && (
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="btn-primary"
                            >
                                Create your first issue
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Table Header */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                            onClick={() => handleSort('title')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Issue
                                                <SortAsc className="h-4 w-4" />
                                                {getSortIcon('title')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                            onClick={() => handleSort('status')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Status
                                                {getSortIcon('status')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                            onClick={() => handleSort('priority')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Priority
                                                {getSortIcon('priority')}
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Project
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Assignee
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                            onClick={() => handleSort('created_at')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Created
                                                {getSortIcon('created_at')}
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {issues.map((issue) => (
                                        <tr
                                            key={issue.id}
                                            className="hover:bg-gray-50"
                                        >
                                            {/* Issue Title and Description */}
                                            <td className="px-6 py-4">
                                                <Link
                                                    to={`/issues/${issue.id}`}
                                                    className="block group"
                                                >
                                                    <div className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                                                        {issue.title}
                                                    </div>
                                                    <div className="text-sm text-gray-500 truncate max-w-xs mt-1">
                                                        {issue.description}
                                                    </div>
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        #{issue.id} • Created by {issue.created_by?.username}
                                                    </div>
                                                </Link>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    {getStatusIcon(issue.status)}
                                                    <span className={`badge ${ISSUE_STATUS_COLORS[issue.status]}`}>
                                                        {getStatusLabel(issue.status)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Priority */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    {getPriorityIcon(issue.priority)}
                                                    <span className={`badge ${ISSUE_PRIORITY_COLORS[issue.priority]}`}>
                                                        {getPriorityLabel(issue.priority)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Project */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Link
                                                    to={`/projects/${issue.project?.id}`}
                                                    className="text-sm text-gray-900 hover:text-primary-600"
                                                >
                                                    {issue.project_name || 'Unknown Project'}
                                                </Link>
                                            </td>

                                            {/* Assignee */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {issue.assigned_to ? (
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-gray-400" />
                                                        <span className="text-sm text-gray-900">
                                                            {issue.assigned_to.username}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400 italic">Unassigned</span>
                                                )}
                                            </td>

                                            {/* Created Date */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    <span className="text-sm text-gray-500">
                                                        {formatDate(issue.created_at)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setDropdownOpen(dropdownOpen === issue.id ? null : issue.id)}
                                                        className="p-1 hover:bg-gray-100 rounded"
                                                    >
                                                        <MoreVertical className="h-5 w-5 text-gray-500" />
                                                    </button>

                                                    {/* Dropdown Menu */}
                                                    {dropdownOpen === issue.id && (
                                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                                            <Link
                                                                to={`/issues/${issue.id}`}
                                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                                                onClick={() => setDropdownOpen(null)}
                                                            >
                                                                <Eye className="h-4 w-4 mr-2" />
                                                                View Details
                                                            </Link>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedIssue(issue);
                                                                    setShowEditModal(true);
                                                                    setDropdownOpen(null);
                                                                }}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                                            >
                                                                <Edit className="h-4 w-4 mr-2" />
                                                                Edit Issue
                                                            </button>
                                                            <div className="border-t border-gray-100 my-1"></div>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedIssue(issue);
                                                                    setShowDeleteModal(true);
                                                                    setDropdownOpen(null);
                                                                }}
                                                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-2" />
                                                                Delete Issue
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Table Footer */}
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <div className="text-sm text-gray-500">
                                Showing <span className="font-medium">{issues.length}</span> issues
                            </div>
                            <div className="flex items-center gap-4">
                                <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2">
                                    <Download className="h-4 w-4" />
                                    Export
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Create Issue Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Create New Issue</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-500"
                                >
                                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={createFormik.handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        className="input"
                                        placeholder="Brief description of the issue"
                                        value={createFormik.values.title}
                                        onChange={createFormik.handleChange}
                                        onBlur={createFormik.handleBlur}
                                    />
                                    {createFormik.touched.title && createFormik.errors.title && (
                                        <p className="mt-1 text-sm text-red-600">{createFormik.errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description *
                                    </label>
                                    <textarea
                                        name="description"
                                        rows="4"
                                        className="input"
                                        placeholder="Detailed description of the issue..."
                                        value={createFormik.values.description}
                                        onChange={createFormik.handleChange}
                                        onBlur={createFormik.handleBlur}
                                    />
                                    {createFormik.touched.description && createFormik.errors.description && (
                                        <p className="mt-1 text-sm text-red-600">{createFormik.errors.description}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Project *
                                        </label>
                                        <select
                                            name="project"
                                            className="input"
                                            value={createFormik.values.project}
                                            onChange={createFormik.handleChange}
                                            onBlur={createFormik.handleBlur}
                                            disabled={loadingProjects}
                                        >
                                            <option value="">Select a project</option>
                                            {projects.map((project) => (
                                                <option key={project.id} value={project.id}>
                                                    {project.name}
                                                </option>
                                            ))}
                                        </select>
                                        {createFormik.touched.project && createFormik.errors.project && (
                                            <p className="mt-1 text-sm text-red-600">{createFormik.errors.project}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Assignee
                                        </label>
                                        <select
                                            name="assigned_to"
                                            className="input"
                                            value={createFormik.values.assigned_to}
                                            onChange={createFormik.handleChange}
                                            onBlur={createFormik.handleBlur}
                                        >
                                            <option value="">Unassigned</option>
                                            {users.map((user) => (
                                                <option key={user.id} value={user.id}>
                                                    {user.username}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status *
                                        </label>
                                        <select
                                            name="status"
                                            className="input"
                                            value={createFormik.values.status}
                                            onChange={createFormik.handleChange}
                                            onBlur={createFormik.handleBlur}
                                        >
                                            {Object.entries(ISSUE_STATUS).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                        {createFormik.touched.status && createFormik.errors.status && (
                                            <p className="mt-1 text-sm text-red-600">{createFormik.errors.status}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Priority *
                                        </label>
                                        <select
                                            name="priority"
                                            className="input"
                                            value={createFormik.values.priority}
                                            onChange={createFormik.handleChange}
                                            onBlur={createFormik.handleBlur}
                                        >
                                            {Object.entries(ISSUE_PRIORITY).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                        {createFormik.touched.priority && createFormik.errors.priority && (
                                            <p className="mt-1 text-sm text-red-600">{createFormik.errors.priority}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createFormik.isSubmitting}
                                        className="btn-primary"
                                    >
                                        {createFormik.isSubmitting ? 'Creating...' : 'Create Issue'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Issue Modal */}
            {showEditModal && selectedIssue && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Edit Issue</h3>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setSelectedIssue(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-500"
                                >
                                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={editFormik.handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        className="input"
                                        value={editFormik.values.title}
                                        onChange={editFormik.handleChange}
                                        onBlur={editFormik.handleBlur}
                                    />
                                    {editFormik.touched.title && editFormik.errors.title && (
                                        <p className="mt-1 text-sm text-red-600">{editFormik.errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description *
                                    </label>
                                    <textarea
                                        name="description"
                                        rows="4"
                                        className="input"
                                        value={editFormik.values.description}
                                        onChange={editFormik.handleChange}
                                        onBlur={editFormik.handleBlur}
                                    />
                                    {editFormik.touched.description && editFormik.errors.description && (
                                        <p className="mt-1 text-sm text-red-600">{editFormik.errors.description}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Project *
                                        </label>
                                        <select
                                            name="project"
                                            className="input"
                                            value={editFormik.values.project}
                                            onChange={editFormik.handleChange}
                                            onBlur={editFormik.handleBlur}
                                            disabled={loadingProjects}
                                        >
                                            <option value="">Select a project</option>
                                            {projects.map((project) => (
                                                <option key={project.id} value={project.id}>
                                                    {project.name}
                                                </option>
                                            ))}
                                        </select>
                                        {editFormik.touched.project && editFormik.errors.project && (
                                            <p className="mt-1 text-sm text-red-600">{editFormik.errors.project}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Assignee
                                        </label>
                                        <select
                                            name="assigned_to"
                                            className="input"
                                            value={editFormik.values.assigned_to}
                                            onChange={editFormik.handleChange}
                                            onBlur={editFormik.handleBlur}
                                        >
                                            <option value="">Unassigned</option>
                                            {users.map((user) => (
                                                <option key={user.id} value={user.id}>
                                                    {user.username}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status *
                                        </label>
                                        <select
                                            name="status"
                                            className="input"
                                            value={editFormik.values.status}
                                            onChange={editFormik.handleChange}
                                            onBlur={editFormik.handleBlur}
                                        >
                                            {Object.entries(ISSUE_STATUS).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                        {editFormik.touched.status && editFormik.errors.status && (
                                            <p className="mt-1 text-sm text-red-600">{editFormik.errors.status}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Priority *
                                        </label>
                                        <select
                                            name="priority"
                                            className="input"
                                            value={editFormik.values.priority}
                                            onChange={editFormik.handleChange}
                                            onBlur={editFormik.handleBlur}
                                        >
                                            {Object.entries(ISSUE_PRIORITY).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                        {editFormik.touched.priority && editFormik.errors.priority && (
                                            <p className="mt-1 text-sm text-red-600">{editFormik.errors.priority}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setSelectedIssue(null);
                                        }}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={editFormik.isSubmitting}
                                        className="btn-primary"
                                    >
                                        {editFormik.isSubmitting ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedIssue && (
                <ConfirmDialog
                    open={showDeleteModal}
                    onClose={() => {
                        setShowDeleteModal(false);
                        setSelectedIssue(null);
                    }}
                    onConfirm={handleDeleteIssue}
                    title="Delete Issue"
                    message={`Are you sure you want to delete "${selectedIssue.title}"? This action cannot be undone.`}
                    confirmText="Delete"
                    cancelText="Cancel"
                    type="danger"
                />
            )}
        </div>
    );
};

export default IssueList;