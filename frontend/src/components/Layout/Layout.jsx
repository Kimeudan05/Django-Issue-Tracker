import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import LoadingSpinner from '../Common/LoadingSpinner';

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { loading } = useAuth();

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar onMenuClick={() => setSidebarOpen(true)} />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="lg:pl-64">
                <div className="py-6">
                    <div className="mx-auto px-4 sm:px-6 md:px-8">
                        {/* Add padding top to account for fixed navbar */}
                        <div className="pt-16">
                            <Outlet />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Layout;