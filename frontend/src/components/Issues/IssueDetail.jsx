import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Edit,
    MessageSquare,
    User,
    Calendar,
    Flag,
    Clock,
    CheckCircle,
    Paperclip,
    MoreVertical,
    Send,
    Trash2
} from 'lucide-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../api/axios';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import SuccessAlert from '../Common/SuccessAlert';
import { formatDate, getInitials } from '../../utils/helpers';
import { ISSUE_STATUS, ISSUE_PRIORITY, ISSUE_STATUS_COLORS, ISSUE_PRIORITY_COLORS } from '../../utils/constants';

const IssueDetail = () => {
    const { id } = useParams();
    const [issue, setIssue] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingComments, setLoadingComments] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [newComment, setNewComment] = useState('');
    const [activeTab, setActiveTab] = useState('details');
    const [dropdownOpen, setDropdownOpen] = useState(null);

    useEffect(() => {
        if (id) {
            fetchIssueDetails();
            fetchComments();
        }
    }, [id]);

    const fetchIssueDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/issues/${id}/`);
            setIssue(response.data);
            setError('');
        } catch (err) {
            setError('Failed to load issue details');
            console.error('Issue detail error:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            setLoadingComments(true);
            const response = await api.get(`/issues/${id}/comments/`);
            setComments(response.data.results || response.data);
        } catch (err) {
            console.error('Comments error:', err);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;

        try {
            await api.post(`/issues/${id}/comments/`, {
                content: newComment.trim()
            });
            setNewComment('');
            fetchComments();
            setSuccess('Comment added successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add comment');
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await api.delete(`/issues/${id}/comments/${commentId}/`);
            setSuccess('Comment deleted successfully!');
            fetchComments();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete comment');
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            await api.patch(`/issues/${id}/`, { status: newStatus });
            setIssue(prev => ({ ...prev, status: newStatus }));
            setSuccess('Status updated successfully!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update status');
        }
    };

    // Edit form validation
    const issueSchema = yup.object({
        title: yup.string().required('Title is required'),
        description: yup.string().required('Description is required'),
        status: yup.string().required('Status is required'),
        priority: yup.string().required('Priority is required'),
        assigned_to: yup.string().required(),
    });

    // Edit form
    const editFormik = useFormik({
        initialValues: {
            title: issue?.title || '',
            description: issue?.description || '',
            status: issue?.status || 'open',
            priority: issue?.priority || 'medium',
            assigned_to: issue?.assigned_to?.id || '',
        },
        validationSchema: issueSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                await api.put(`/issues/${id}/`, values);
                setSuccess('Issue updated successfully!');
                setShowEditModal(false);
                fetchIssueDetails();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to update issue');
            }
        },
    });

    if (loading) return <LoadingSpinner />;
    if (!issue) return <ErrorAlert error="Issue not found" />;

    const statusOptions = [
        { value: 'open', label: 'Open', icon: <Flag className="h-4 w-4" />, color: 'bg-red-100 text-red-800' },
        { value: 'in_progress', label: 'In Progress', icon: <Clock className="h-4 w-4" />, color: 'bg-blue-100 text-blue-800' },
        { value: 'review', label: 'Review', icon: <MessageSquare className="h-4 w-4" />, color: 'bg-yellow-100 text-yellow-800' },
        { value: 'resolved', label: 'Resolved', icon: <CheckCircle className="h-4 w-4" />, color: 'bg-green-100 text-green-800' },
        { value: 'closed', label: 'Closed', icon: <CheckCircle className="h-4 w-4" />, color: 'bg-gray-100 text-gray-800' },
    ];

    const priorityOptions = [
        { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
        { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
        { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
        { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        to="/issues/new"
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{issue.title}</h1>
                        <div className="flex items-center gap-3 mt-1">
                            <span className={`badge ${ISSUE_STATUS_COLORS[issue.status]}`}>
                                {ISSUE_STATUS[issue.status]}
                            </span>
                            <span className={`badge ${ISSUE_PRIORITY_COLORS[issue.priority]}`}>
                                {ISSUE_PRIORITY[issue.priority]}
                            </span>
                            <span className="text-sm text-gray-500">
                                #{issue.id} • Created {formatDate(issue.created_at)}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowEditModal(true)}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <Edit className="h-5 w-5" />
                        Edit
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {error && <ErrorAlert error={error} onClose={() => setError('')} />}
            {success && <SuccessAlert message={success} onClose={() => setSuccess('')} />}

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    {['details', 'comments', 'activity'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }
              `}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            {tab === 'comments' && (
                                <span className="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                                    {comments.length}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Issue Details */}
                <div className="lg:col-span-2 space-y-6">
                    {activeTab === 'details' && (
                        <>
                            {/* Description */}
                            <div className="card">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Description</h3>
                                </div>
                                <div className="p-6">
                                    <p className="text-gray-700 whitespace-pre-line">{issue.description}</p>
                                </div>
                            </div>

                            {/* Comments Section */}
                            <div className="card">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Comments</h3>
                                </div>

                                {/* Comments List */}
                                <div className="divide-y divide-gray-200">
                                    {loadingComments ? (
                                        <div className="p-8">
                                            <LoadingSpinner />
                                        </div>
                                    ) : comments.length === 0 ? (
                                        <div className="p-8 text-center">
                                            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-500">No comments yet. Start the conversation!</p>
                                        </div>
                                    ) : (
                                        comments.map((comment) => (
                                            <div key={comment.id} className="p-6">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start gap-3">
                                                        <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                                                            <span className="text-primary-800 font-medium text-sm">
                                                                {getInitials(comment.user?.first_name + ' ' + comment.user?.last_name)}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-gray-900">
                                                                    {comment.user?.username}
                                                                </span>
                                                                <span className="text-xs text-gray-500">
                                                                    {formatDate(comment.created_at)}
                                                                </span>
                                                            </div>
                                                            <p className="mt-2 text-gray-700">{comment.content}</p>
                                                        </div>
                                                    </div>
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => setDropdownOpen(dropdownOpen === comment.id ? null : comment.id)}
                                                            className="p-1 hover:bg-gray-100 rounded"
                                                        >
                                                            <MoreVertical className="h-5 w-5 text-gray-500" />
                                                        </button>

                                                        {dropdownOpen === comment.id && (
                                                            <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                                                <button
                                                                    onClick={() => {
                                                                        handleDeleteComment(comment.id);
                                                                        setDropdownOpen(null);
                                                                    }}
                                                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                                                                >
                                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                {/* Add Comment */}
                                <div className="p-6 border-t border-gray-200">
                                    <div className="flex gap-3">
                                        <div className="flex-shrink-0">
                                            <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                                                <span className="text-primary-800 font-medium text-sm">ME</span>
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <textarea
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="Add a comment..."
                                                rows="3"
                                                className="input"
                                            />
                                            <div className="flex justify-between items-center mt-3">
                                                <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2">
                                                    <Paperclip className="h-4 w-4" />
                                                    Attach files
                                                </button>
                                                <button
                                                    onClick={handleAddComment}
                                                    disabled={!newComment.trim()}
                                                    className="btn-primary flex items-center gap-2"
                                                >
                                                    <Send className="h-4 w-4" />
                                                    Comment
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'activity' && (
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity</h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-900">
                                            Issue was created by {issue.created_by?.username}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {formatDate(issue.created_at)}
                                        </p>
                                    </div>
                                </div>
                                {issue.updated_at !== issue.created_at && (
                                    <div className="flex items-start gap-3">
                                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                            <Edit className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-900">
                                                Issue was last updated
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatDate(issue.updated_at)}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Sidebar */}
                <div className="space-y-6">
                    {/* Status Card */}
                    <div className="card">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">Status</h3>
                        </div>
                        <div className="p-6">
                            <div className="space-y-2">
                                {statusOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => handleStatusChange(option.value)}
                                        className={`
                      w-full flex items-center justify-between p-3 rounded-lg text-left
                      ${issue.status === option.value
                                                ? option.color
                                                : 'hover:bg-gray-50'
                                            }
                    `}
                                    >
                                        <div className="flex items-center gap-3">
                                            {option.icon}
                                            <span className="font-medium">{option.label}</span>
                                        </div>
                                        {issue.status === option.value && (
                                            <CheckCircle className="h-5 w-5" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Details Card */}
                    <div className="card">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">Details</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Priority */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Priority
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {priorityOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => editFormik.setFieldValue('priority', option.value)}
                                            className={`
                        px-3 py-1 rounded-lg text-sm font-medium
                        ${issue.priority === option.value
                                                    ? option.color
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }
                      `}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Assignee */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Assignee
                                </label>
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    {issue.assigned_to ? (
                                        <>
                                            <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                                                <span className="text-primary-800 font-medium text-sm">
                                                    {getInitials(issue.assigned_to.first_name + ' ' + issue.assigned_to.last_name)}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {issue.assigned_to.username}
                                                </p>
                                                <p className="text-sm text-gray-500">{issue.assigned_to.email}</p>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex items-center gap-3 text-gray-500">
                                            <User className="h-5 w-5" />
                                            <span>Unassigned</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Project */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Project
                                </label>
                                <Link
                                    to={`/projects/${issue.project?.id}`}
                                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                                >
                                    <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <span className="text-blue-800 font-medium text-sm">P</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{issue.project?.name}</p>
                                        <p className="text-sm text-gray-500">View project</p>
                                    </div>
                                </Link>
                            </div>

                            {/* Created Info */}
                            <div className="pt-4 border-t border-gray-200">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Created by</span>
                                        <span className="font-medium text-gray-900">{issue.created_by?.username}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Created at</span>
                                        <span className="font-medium text-gray-900">{formatDate(issue.created_at)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Last updated</span>
                                        <span className="font-medium text-gray-900">{formatDate(issue.updated_at)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Issue Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Edit Issue</h3>
                                <button
                                    onClick={() => setShowEditModal(false)}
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
                                        onClick={() => setShowEditModal(false)}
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
        </div>
    );
};

export default IssueDetail;