import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit,
    Trash2,
    Users,
    Calendar,
    Eye
} from 'lucide-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../api/axios';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import SuccessAlert from '../Common/SuccessAlert';
import ConfirmDialog from '../Common/ConfirmDialog';
import { formatDate, getInitials } from '../../utils/helpers';

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(null);

    // Fetch projects on component mount
    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const response = await api.get('/projects/');
            setProjects(response.data.results || response.data);
            setError('');
        } catch (err) {
            setError('Failed to load projects');
            console.error('Projects error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Create project validation schema
    const createProjectSchema = yup.object({
        name: yup.string().required('Project name is required').min(3, 'Name must be at least 3 characters'),
        description: yup.string().required('Description is required'),
    });

    // Create project form
    const createFormik = useFormik({
        initialValues: {
            name: '',
            description: '',
        },
        validationSchema: createProjectSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                await api.post('/projects/', values);
                setSuccess('Project created successfully!');
                setShowCreateModal(false);
                resetForm();
                fetchProjects();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to create project');
            }
        },
    });

    // Edit project form
    const editFormik = useFormik({
        initialValues: {
            name: selectedProject?.name || '',
            description: selectedProject?.description || '',
        },
        validationSchema: createProjectSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                await api.put(`/projects/${selectedProject.id}/`, values);
                setSuccess('Project updated successfully!');
                setShowEditModal(false);
                setSelectedProject(null);
                fetchProjects();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to update project');
            }
        },
    });

    // Handle project deletion
    const handleDeleteProject = async () => {
        try {
            await api.delete(`/projects/${selectedProject.id}/`);
            setSuccess('Project deleted successfully!');
            setShowDeleteModal(false);
            setSelectedProject(null);
            fetchProjects();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete project');
        }
    };

    // Filter projects based on search term
    const filteredProjects = projects.filter(project =>
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
                    <p className="text-gray-600">Manage and track all your projects</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary flex items-center justify-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    New Project
                </button>
            </div>

            {/* Alerts */}
            {error && <ErrorAlert error={error} onClose={() => setError('')} />}
            {success && <SuccessAlert message={success} onClose={() => setSuccess('')} />}

            {/* Search and Filter Bar */}
            <div className="card p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            className="input pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn-secondary flex items-center justify-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filter
                    </button>
                </div>
            </div>

            {/* Projects Grid */}
            {filteredProjects.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Folder className="h-12 w-12 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
                    <p className="text-gray-500 mb-6">
                        {searchTerm ? 'Try a different search term' : 'Get started by creating a new project'}
                    </p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-primary"
                    >
                        Create your first project
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <div key={project.id} className="card hover:shadow-lg transition-shadow duration-200">
                            <div className="p-6">
                                {/* Project Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                                            {project.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Created by {project.created_by?.username || 'Unknown'}
                                        </p>
                                    </div>
                                    <div className="relative">
                                        <button
                                            onClick={() => setDropdownOpen(dropdownOpen === project.id ? null : project.id)}
                                            className="p-1 hover:bg-gray-100 rounded"
                                        >
                                            <MoreVertical className="h-5 w-5 text-gray-500" />
                                        </button>

                                        {/* Dropdown Menu */}
                                        {dropdownOpen === project.id && (
                                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                                <button
                                                    onClick={() => {
                                                        setSelectedProject(project);
                                                        setShowEditModal(true);
                                                        setDropdownOpen(null);
                                                    }}
                                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                                >
                                                    <Edit className="h-4 w-4 mr-2" />
                                                    Edit Project
                                                </button>
                                                <Link
                                                    to={`/projects/${project.id}`}
                                                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                                    onClick={() => setDropdownOpen(null)}
                                                >
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    View Details
                                                </Link>
                                                <div className="border-t border-gray-100 my-1"></div>
                                                <button
                                                    onClick={() => {
                                                        setSelectedProject(project);
                                                        setShowDeleteModal(true);
                                                        setDropdownOpen(null);
                                                    }}
                                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                                                >
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Delete Project
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Project Description */}
                                <p className="text-gray-600 text-sm mb-6 line-clamp-3">
                                    {project.description}
                                </p>

                                {/* Project Stats */}
                                <div className="flex items-center justify-between text-sm text-gray-500">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1">
                                            <Users className="h-4 w-4" />
                                            <span>{project.members?.length || 0} members</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            <span>{formatDate(project.created_at)}</span>
                                        </div>
                                    </div>
                                    <Link
                                        to={`/projects/${project.id}`}
                                        className="text-primary-600 hover:text-primary-700 font-medium"
                                    >
                                        View →
                                    </Link>
                                </div>

                                {/* Project Members Preview */}
                                {project.members && project.members.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm text-gray-500">Team</span>
                                            <button className="text-xs text-primary-600 hover:text-primary-700">
                                                + Add member
                                            </button>
                                        </div>
                                        <div className="flex -space-x-2">
                                            {project.members.slice(0, 5).map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="h-8 w-8 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center"
                                                    title={member.username}
                                                >
                                                    <span className="text-xs font-medium text-primary-800">
                                                        {getInitials(member.first_name + ' ' + member.last_name)}
                                                    </span>
                                                </div>
                                            ))}
                                            {project.members.length > 5 && (
                                                <div className="h-8 w-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                                                    <span className="text-xs font-medium text-gray-600">
                                                        +{project.members.length - 5}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Project Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Create New Project</h3>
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
                                        Project Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="input"
                                        value={createFormik.values.name}
                                        onChange={createFormik.handleChange}
                                        onBlur={createFormik.handleBlur}
                                    />
                                    {createFormik.touched.name && createFormik.errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{createFormik.errors.name}</p>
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
                                        value={createFormik.values.description}
                                        onChange={createFormik.handleChange}
                                        onBlur={createFormik.handleBlur}
                                    />
                                    {createFormik.touched.description && createFormik.errors.description && (
                                        <p className="mt-1 text-sm text-red-600">{createFormik.errors.description}</p>
                                    )}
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
                                        {createFormik.isSubmitting ? 'Creating...' : 'Create Project'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Project Modal */}
            {showEditModal && selectedProject && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">Edit Project</h3>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setSelectedProject(null);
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
                                        Project Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="input"
                                        value={editFormik.values.name}
                                        onChange={editFormik.handleChange}
                                        onBlur={editFormik.handleBlur}
                                    />
                                    {editFormik.touched.name && editFormik.errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{editFormik.errors.name}</p>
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

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setSelectedProject(null);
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
            {showDeleteModal && selectedProject && (
                <ConfirmDialog
                    open={showDeleteModal}
                    onClose={() => {
                        setShowDeleteModal(false);
                        setSelectedProject(null);
                    }}
                    onConfirm={handleDeleteProject}
                    title="Delete Project"
                    message={`Are you sure you want to delete "${selectedProject.name}"? This action cannot be undone.`}
                    confirmText="Delete"
                    cancelText="Cancel"
                />
            )}
        </div>
    );
};

// Add the missing Folder icon import
const Folder = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
);

export default ProjectList;