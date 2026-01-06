import { Link, Outlet } from '@tanstack/react-router';

export function Layout() {
    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <nav className="border-b bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Link to="/" className="font-bold text-xl text-blue-600 tracking-tight">
                            Gym Tracker
                        </Link>
                        {/* Add more nav links here if needed */}
                    </div>
                    <div className="text-sm text-gray-500">
                        v0.1
                    </div>
                </div>
            </nav>
            <main className="max-w-5xl mx-auto px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
}
