import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

const NotFound = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full text-center">
                <div className="flex justify-center">
                    <AlertTriangle className="h-24 w-24 text-yellow-400" />
                </div>
                <h1 className="mt-6 text-4xl font-bold text-gray-900">404</h1>
                <p className="mt-2 text-lg text-gray-600">Page not found</p>
                <p className="mt-2 text-gray-500">
                    Sorry, we couldn't find the page you're looking for.
                </p>
                <div className="mt-8">
                    <Link
                        to="/"
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                        <Home className="h-4 w-4 mr-2" />
                        Go back home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;