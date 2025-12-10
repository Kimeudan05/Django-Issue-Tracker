import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Folder,
    AlertCircle,
    User,
    Settings,
    BarChart3,
    Users,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
    const location = useLocation();

    const menuItems = [
        { text: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" />, path: '/' },
        { text: 'Projects', icon: <Folder className="h-5 w-5" />, path: '/projects' },
        { text: 'Issues', icon: <AlertCircle className="h-5 w-5" />, path: '/issues' },
        { text: 'Team', icon: <Users className="h-5 w-5" />, path: '/team' },
        { text: 'Analytics', icon: <BarChart3 className="h-5 w-5" />, path: '/analytics' },
        { text: 'Profile', icon: <User className="h-5 w-5" />, path: '/profile' },
        { text: 'Settings', icon: <Settings className="h-5 w-5" />, path: '/settings' },
    ];

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
                    onClick={onClose}
                ></div>
            )}


            {/* Sidebar */}
            <aside
                className={`
        fixed top-0 left-0 z-40 w-64 h-full bg-white border-r border-gray-200
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:fixed lg:top-0 lg:left-0
    `}
            >


                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">IT</span>
                            </div>
                            <span className="text-xl font-bold text-gray-900">Issue Tracker</span>
                        </Link>
                    </div>

                    {/* Menu */}
                    <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                        {menuItems.map((item) => (
                            <Link
                                key={item.text}
                                to={item.path}
                                onClick={onClose}
                                className={`
                  flex items-center px-3 py-2 text-sm font-medium rounded-lg
                  transition-colors duration-150
                  ${isActive(item.path)
                                        ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                                    }
                `}
                            >
                                <span className={`mr-3 ${isActive(item.path) ? 'text-primary-600' : 'text-gray-400'}`}>
                                    {item.icon}
                                </span>
                                {item.text}
                            </Link>
                        ))}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-gray-200">
                        <div className="flex items-center">
                            <div className="h-9 w-9 bg-primary-100 rounded-full flex items-center justify-center">
                                <span className="text-primary-800 font-medium text-sm">IT</span>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-700">Issue Tracker v1.0</p>
                                <p className="text-xs text-gray-500">© 2024</p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;