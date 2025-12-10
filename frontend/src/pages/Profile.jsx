import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { User, Mail, Key, Save } from 'lucide-react';
import ErrorAlert from '../components/Common/ErrorAlert';
import SuccessAlert from '../components/Common/SuccessAlert';
import LoadingSpinner from '../components/Common/LoadingSpinner';

const Profile = () => {
    const { user, updateProfile, changePassword } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const profileSchema = yup.object({
        username: yup
            .string()
            .required('Username is required')
            .min(3, 'Username must be at least 3 characters'),
        email: yup
            .string()
            .email('Invalid email')
            .required('Email is required'),
        first_name: yup.string(),
        last_name: yup.string(),
    });

    const passwordSchema = yup.object({
        old_password: yup.string().required('Current password is required'),
        password: yup
            .string()
            .required('New password is required')
            .min(6, 'Password must be at least 6 characters'),
        password2: yup
            .string()
            .required('Confirm password is required')
            .oneOf([yup.ref('password')], 'Passwords must match'),
    });

    const profileFormik = useFormik({
        initialValues: {
            username: user?.username || '',
            email: user?.email || '',
            first_name: user?.first_name || '',
            last_name: user?.last_name || '',
        },
        validationSchema: profileSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            setProfileError('');
            setProfileSuccess('');

            const result = await updateProfile(values);

            if (result.success) {
                setProfileSuccess('Profile updated successfully!');
            } else {
                setProfileError(result.error);
            }
        },
    });

    const passwordFormik = useFormik({
        initialValues: {
            old_password: '',
            password: '',
            password2: '',
        },
        validationSchema: passwordSchema,
        onSubmit: async (values) => {
            setPasswordError('');
            setPasswordSuccess('');

            const result = await changePassword(values);

            if (result.success) {
                setPasswordSuccess('Password changed successfully!');
                passwordFormik.resetForm();
            } else {
                setPasswordError(result.error);
            }
        },
    });

    if (!user) return <LoadingSpinner />;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
                <p className="text-gray-600">Manage your account settings and preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar */}
                <div className="lg:col-span-1">
                    <div className="card p-4">
                        <div className="space-y-1">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'profile'
                                    ? 'bg-primary-50 text-primary-700 font-medium'
                                    : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center">
                                    <User className="h-5 w-5 mr-3" />
                                    Profile
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('password')}
                                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'password'
                                    ? 'bg-primary-50 text-primary-700 font-medium'
                                    : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex items-center">
                                    <Key className="h-5 w-5 mr-3" />
                                    Password
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main content */}
                <div className="lg:col-span-3">
                    {activeTab === 'profile' && (
                        <div className="card p-6">
                            <div className="flex items-center mb-6">
                                <div className="h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
                                    <span className="text-primary-800 font-bold text-lg">
                                        {user.first_name?.[0] || user.username[0]}
                                    </span>
                                </div>
                                <div className="ml-4">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        {user.first_name} {user.last_name}
                                    </h2>
                                    <p className="text-gray-600">{user.email}</p>
                                </div>
                            </div>

                            {profileSuccess && (
                                <SuccessAlert message={profileSuccess} onClose={() => setProfileSuccess('')} />
                            )}
                            {profileError && (
                                <ErrorAlert error={profileError} onClose={() => setProfileError('')} />
                            )}

                            <form onSubmit={profileFormik.handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            First Name
                                        </label>
                                        <input
                                            type="text"
                                            name="first_name"
                                            placeholder='first name'
                                            className="input"
                                            value={profileFormik.values.first_name}
                                            onChange={profileFormik.handleChange}
                                            onBlur={profileFormik.handleBlur}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Last Name
                                        </label>
                                        <input
                                            type="text"
                                            name="last_name"
                                            className="input"
                                            placeholder='last name'
                                            value={profileFormik.values.last_name}
                                            onChange={profileFormik.handleChange}
                                            onBlur={profileFormik.handleBlur}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="input"
                                        placeholder='username'
                                        value={profileFormik.values.username}
                                        onChange={profileFormik.handleChange}
                                        onBlur={profileFormik.handleBlur}
                                    />
                                    {profileFormik.touched.username && profileFormik.errors.username && (
                                        <p className="mt-1 text-sm text-red-600">{profileFormik.errors.username}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            className="input pl-10"
                                            placeholder='xyz@example.com'
                                            value={profileFormik.values.email}
                                            onChange={profileFormik.handleChange}
                                            onBlur={profileFormik.handleBlur}
                                        />
                                    </div>
                                    {profileFormik.touched.email && profileFormik.errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{profileFormik.errors.email}</p>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={profileFormik.isSubmitting}
                                        className="btn-primary flex items-center"
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        {profileFormik.isSubmitting ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'password' && (
                        <div className="card p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-6">Change Password</h2>

                            {passwordSuccess && (
                                <SuccessAlert message={passwordSuccess} onClose={() => setPasswordSuccess('')} />
                            )}
                            {passwordError && (
                                <ErrorAlert error={passwordError} onClose={() => setPasswordError('')} />
                            )}

                            <form onSubmit={passwordFormik.handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        name="old_password"
                                        className="input"
                                        placeholder='Current password'
                                        value={passwordFormik.values.old_password}
                                        onChange={passwordFormik.handleChange}
                                        onBlur={passwordFormik.handleBlur}
                                    />
                                    {passwordFormik.touched.old_password && passwordFormik.errors.old_password && (
                                        <p className="mt-1 text-sm text-red-600">{passwordFormik.errors.old_password}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            className="input"
                                            placeholder='new password'
                                            value={passwordFormik.values.password}
                                            onChange={passwordFormik.handleChange}
                                            onBlur={passwordFormik.handleBlur}
                                        />
                                        {passwordFormik.touched.password && passwordFormik.errors.password && (
                                            <p className="mt-1 text-sm text-red-600">{passwordFormik.errors.password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            name="password2"
                                            className="input"
                                            placeholder='re-enter password'
                                            value={passwordFormik.values.password2}
                                            onChange={passwordFormik.handleChange}
                                            onBlur={passwordFormik.handleBlur}
                                        />
                                        {passwordFormik.touched.password2 && passwordFormik.errors.password2 && (
                                            <p className="mt-1 text-sm text-red-600">{passwordFormik.errors.password2}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={passwordFormik.isSubmitting}
                                        className="btn-primary flex items-center"
                                    >
                                        <Key className="h-4 w-4 mr-2" />
                                        {passwordFormik.isSubmitting ? 'Changing...' : 'Change Password'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;