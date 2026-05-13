import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    ChefHat, Home, UtensilsCrossed, Calendar, ShoppingCart,
    Settings, LogOut, Menu, X
} from 'lucide-react';

const NAV_ITEMS = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/pantry', icon: UtensilsCrossed, label: 'Pantry' },
    { to: '/generate', icon: ChefHat, label: 'Generate' },
    { to: '/recipes', icon: UtensilsCrossed, label: 'Recipes' },
    { to: '/meal-plan', icon: Calendar, label: 'Meal Plan' },
    { to: '/shopping-list', icon: ShoppingCart, label: 'Shopping' },
];

const Navbar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center gap-2 text-xl font-semibold text-gray-900 shrink-0">
                        <ChefHat className="w-7 h-7 text-emerald-500" />
                        <span className="hidden sm:inline">AI Recipe Generator</span>
                        <span className="sm:hidden">AI Recipe</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {NAV_ITEMS.map(item => (
                            <NavLink key={item.to} to={item.to} icon={<item.icon className="w-4 h-4" />} label={item.label} />
                        ))}
                    </div>

                    {/* Right side: Settings + Logout + Mobile Toggle */}
                    <div className="flex items-center gap-2">
                        <Link
                            to="/settings"
                            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            onClick={() => setMobileOpen(false)}
                        >
                            <Settings className="w-5 h-5" />
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                        </button>

                        {/* Mobile hamburger */}
                        <button
                            onClick={() => setMobileOpen(v => !v)}
                            className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="Toggle menu"
                        >
                            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu dropdown */}
            {mobileOpen && (
                <div className="md:hidden border-t border-gray-200 bg-white">
                    <div className="px-4 py-3 space-y-1">
                        {NAV_ITEMS.map(item => (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </Link>
                        ))}
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};

const NavLink = ({ to, icon, label }) => (
    <Link
        to={to}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
    >
        {icon}
        <span>{label}</span>
    </Link>
);

export default Navbar;
