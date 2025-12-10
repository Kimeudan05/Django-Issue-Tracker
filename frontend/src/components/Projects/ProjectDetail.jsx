import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Settings,
    Users,
    Plus,
    Calendar,
    FileText,
    MessageSquare,
    CheckCircle,
    Clock,
    AlertCircle,
    X,
    UserPlus
} from 'lucide-react';
import api from '../../api/axios';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import SuccessAlert from '../Common/SuccessAlert';
import { formatDate, getInitials } from '../../utils/helpers';
import { ISSUE_STATUS_COLORS } from '../../utils/constants';

const ProjectDetail = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [showAddMember, setShowAddMember] = useState(false);
    const [newMemberUsername, setNewMemberUsername] = useState('');

    useEffect(() => {
        if (id) {
            fetchProjectDetails();
            fetchProjectIssues();
        }
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/projects/${id}/`);
            setProject(response.data);
            setError('');
        } catch (err) {
            setError('Failed to load project details');
            console.error('Project detail error:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectIssues = async () => {
        try {
            const response = await api.get(`/issues/?project=${id}`);
            setIssues(response.data.results || response.data);
        } catch (err) {
            console.error('Project issues error:', err);
        }
    };

    const handleAddMember = async () => {
        if (!newMemberUsername.trim()) return;

        try {
            await api.post(`/projects/${id}/add_member/`, {
                username: newMemberUsername.trim()
            });
            setSuccess('Member added successfully!');
            setNewMemberUsername('');
            setShowAddMember(false);
            fetchProjectDetails(); // Refresh project data
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (memberId) => {
        try {
            await api.delete(`/projects/${id}/members/${memberId}/`);
            setSuccess('Member removed successfully!');
            fetchProjectDetails(); // Refresh project data
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to remove member');
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!project) return <ErrorAlert error="Project not found" />;

    const stats = [
        {
            label: 'Total Issues',
            value: issues.length,
            icon: <FileText className="h-5 w-5" />,
            color: 'bg-blue-100 text-blue-600',
        },
        {
            label: 'Open Issues',
            value: issues.filter(i => i.status === 'open').length,
            icon: <AlertCircle className="h-5 w-5" />,
            color: 'bg-red-100 text-red-600',
        },
        {
            label: 'In Progress',
            value: issues.filter(i => i.status === 'in_progress').length,
            icon: <Clock className="h-5 w-5" />,
            color: 'bg-yellow-100 text-yellow-600',
        },
        {
            label: 'Resolved',
            value: issues.filter(i => i.status === 'resolved').length,
            icon: <CheckCircle className="h-5 w-5" />,
            color: 'bg-green-100 text-green-600',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        to="/projects"
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                        <p className="text-gray-600">{project.description}</p>
                    </div>
                </div>
                <button className="btn-secondary flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Settings
                </button>
            </div>

            {/* Alerts */}
            {error && <ErrorAlert error={error} onClose={() => setError('')} />}
            {success && <SuccessAlert message={success} onClose={() => setSuccess('')} />}

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    {['overview', 'issues', 'team', 'activity'].map((tab) => (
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
                        </button>
                    ))}
                </nav>
            </div>

            {/* Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div key={index} className="card p-6">
                                <div className="flex items-center justify-between">
                                    <div className={`p-3 rounded-lg ${stat.color}`}>
                                        {stat.icon}
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                        <p className="text-sm text-gray-500">{stat.label}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Issues */}
                    <div className="card">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Recent Issues</h3>
                            <Link
                                to={`/issues?project=${id}`}
                                className="text-sm text-primary-600 hover:text-primary-700"
                            >
                                View all →
                            </Link>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {issues.slice(0, 5).map((issue) => (
                                <Link
                                    key={issue.id}
                                    to={`/issues/${issue.id}`}
                                    className="block p-6 hover:bg-gray-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium text-gray-900">{issue.title}</h4>
                                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                {issue.description}
                                            </p>
                                            <div className="flex items-center gap-3 mt-2">
                                                <span className={`badge ${ISSUE_STATUS_COLORS[issue.status]}`}>
                                                    {issue.status}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    #{issue.id} • Created {formatDate(issue.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm text-gray-900">
                                                {issue.assigned_to?.username || 'Unassigned'}
                                            </div>
                                            <div className="text-xs text-gray-500">Assignee</div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            {issues.length === 0 && (
                                <div className="p-12 text-center">
                                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <h4 className="text-lg font-medium text-gray-900 mb-2">No issues yet</h4>
                                    <p className="text-gray-500 mb-6">
                                        Create your first issue to start tracking work
                                    </p>
                                    <Link
                                        to="/issues/new?project=${id}`"
                                        className="btn-primary inline-flex items-center gap-2"
                                    >
                                        <Plus className="h-5 w-5" />
                                        Create Issue
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'team' && (
                <div className="card">
                    <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                        <button
                            onClick={() => setShowAddMember(true)}
                            className="btn-primary flex items-center gap-2"
                        >
                            <UserPlus className="h-5 w-5" />
                            Add Member
                        </button>
                    </div>

                    {/* Add Member Modal */}
                    {showAddMember && (
                        <div className="p-6 border-b border-gray-200 bg-gray-50">
                            <div className="flex items-center gap-4">
                                <input
                                    type="text"
                                    placeholder="Enter username"
                                    className="input flex-1"
                                    value={newMemberUsername}
                                    onChange={(e) => setNewMemberUsername(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddMember()}
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleAddMember}
                                        className="btn-primary"
                                    >
                                        Add
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowAddMember(false);
                                            setNewMemberUsername('');
                                        }}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="divide-y divide-gray-200">
                        {project.members?.map((member) => (
                            <div key={member.id} className="p-6 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                                        <span className="text-primary-800 font-medium">
                                            {getInitials(member.first_name + ' ' + member.last_name)}
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900">
                                            {member.first_name} {member.last_name}
                                        </h4>
                                        <p className="text-sm text-gray-500">{member.email}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-500">@{member.username}</span>
                                            {member.id === project.created_by.id && (
                                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                                    Owner
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {member.id !== project.created_by.id && (
                                    <button
                                        onClick={() => handleRemoveMember(member.id)}
                                        className="text-sm text-red-600 hover:text-red-700"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'issues' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">Project Issues</h3>
                        <Link
                            to="/issues/new"
                            className="btn-primary flex items-center gap-2"
                        >
                            <Plus className="h-5 w-5" />
                            New Issue
                        </Link>
                    </div>

                    <div className="card overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Issue
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Priority
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Assignee
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Created
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {issues.map((issue) => (
                                    <tr
                                        key={issue.id}
                                        className="hover:bg-gray-50 cursor-pointer"
                                        onClick={() => window.location.href = `/issues/${issue.id}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {issue.title}
                                            </div>
                                            <div className="text-sm text-gray-500 truncate max-w-xs">
                                                {issue.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${ISSUE_STATUS_COLORS[issue.status]}`}>
                                                {issue.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${issue.priority === 'high' || issue.priority === 'critical'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {issue.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {issue.assigned_to?.username || 'Unassigned'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(issue.created_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetail;