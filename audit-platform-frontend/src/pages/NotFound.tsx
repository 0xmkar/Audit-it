import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { Button } from '../components/shared/Button';

export function NotFound() {
    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <div className="text-center">
                <div className="mb-8">
                    <Search className="w-24 h-24 mx-auto text-gray-400 dark:text-gray-600" />
                </div>

                <h1 className="text-6xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    404
                </h1>

                <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4">
                    Page Not Found
                </h2>

                <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                    The page you're looking for doesn't exist or has been moved.
                </p>

                <Link to="/">
                    <Button size="lg" icon={<Home className="w-5 h-5" />}>
                        Back to Home
                    </Button>
                </Link>
            </div>
        </div>
    );
}
