import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Menu, X, Shield, Bell, User, LogOut, LayoutDashboard, FileText, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import clsx from 'clsx';

export function Navigation() {
    const location = useLocation();
    const { isConnected } = useAccount();
    const { user, isAuthenticated, isAuditor, logout } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    const userNavItems = [
        { path: '/submit', label: 'Submit Contract', icon: FileText },
        { path: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    ];

    const auditorNavItems = [
        { path: '/auditor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ];

    const navItems = isAuditor ? auditorNavItems : userNavItems;

    const isActivePath = (path: string) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
            <div className="container-custom">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-primary rounded-2xl">
                                <Shield className="w-7 h-7 text-white" />
                            </div>
                        </div>
                        <div>
                            <span className="text-2xl font-black">Audit</span>
                            <span className="text-2xl font-black gradient-text">Vault</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    {isAuthenticated && (
                        <div className="hidden md:flex items-center gap-2">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={clsx(
                                        'flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-300',
                                        isActivePath(item.path)
                                            ? 'bg-gray-900 text-white shadow-lg'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    )}
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    )}

                    {/* Right Section */}
                    <div className="flex items-center gap-4">
                        {/* Notifications */}
                        {isAuthenticated && (
                            <button className="relative p-3 rounded-full hover:bg-gray-100 transition-colors">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full"></span>
                            </button>
                        )}

                        {/* Wallet Connect */}
                        <div className="hidden md:block">
                            <ConnectButton.Custom>
                                {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
                                    const ready = mounted;
                                    const connected = ready && account && chain;

                                    return (
                                        <div
                                            {...(!ready && {
                                                'aria-hidden': true,
                                                style: {
                                                    opacity: 0,
                                                    pointerEvents: 'none',
                                                    userSelect: 'none',
                                                },
                                            })}
                                        >
                                            {(() => {
                                                if (!connected) {
                                                    return (
                                                        <button onClick={openConnectModal} className="btn-primary">
                                                            Connect Wallet
                                                        </button>
                                                    );
                                                }

                                                if (chain.unsupported) {
                                                    return (
                                                        <button onClick={openChainModal} className="btn-outline !border-red-500 !text-red-500">
                                                            Wrong network
                                                        </button>
                                                    );
                                                }

                                                return (
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            onClick={openChainModal}
                                                            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                                                        >
                                                            {chain.hasIcon && (
                                                                <div className="w-5 h-5 rounded-full overflow-hidden">
                                                                    {chain.iconUrl && (
                                                                        <img alt={chain.name ?? 'Chain icon'} src={chain.iconUrl} className="w-full h-full" />
                                                                    )}
                                                                </div>
                                                            )}
                                                            <span className="font-semibold text-sm">{chain.name}</span>
                                                        </button>

                                                        <button
                                                            onClick={openAccountModal}
                                                            className="flex items-center gap-3 px-5 py-2.5 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-all hover:shadow-lg"
                                                        >
                                                            <div className="w-6 h-6 rounded-full bg-gradient-primary"></div>
                                                            <span className="font-semibold">{account.displayName}</span>
                                                        </button>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    );
                                }}
                            </ConnectButton.Custom>
                        </div>

                        {/* Profile Menu */}
                        {isAuthenticated && user && (
                            <div className="relative hidden md:block">
                                <button
                                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                    className="flex items-center gap-3 p-2 pr-4 rounded-full hover:bg-gray-100 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
                                        {user.name?.[0] || 'U'}
                                    </div>
                                </button>

                                {profileMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)}></div>
                                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-scale-in">
                                            <div className="p-6 border-b border-gray-100">
                                                <div className="font-bold text-lg">{user.name || 'User'}</div>
                                                <div className="text-sm text-gray-500">{user.email || 'user@example.com'}</div>
                                                {user.role && (
                                                    <div className="mt-2 inline-block px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-semibold uppercase">
                                                        {user.role}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-2">
                                                <Link
                                                    to={isAuditor ? '/auditor/dashboard' : '/dashboard'}
                                                    className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-gray-100 transition-colors"
                                                    onClick={() => setProfileMenuOpen(false)}
                                                >
                                                    <LayoutDashboard className="w-5 h-5" />
                                                    <span className="font-medium">Dashboard</span>
                                                </Link>
                                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-gray-100 transition-colors">
                                                    <Settings className="w-5 h-5" />
                                                    <span className="font-medium">Settings</span>
                                                </button>
                                            </div>
                                            <div className="p-2 border-t border-gray-100">
                                                <button
                                                    onClick={() => {
                                                        logout();
                                                        setProfileMenuOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-red-50 text-red-600 transition-colors"
                                                >
                                                    <LogOut className="w-5 h-5" />
                                                    <span className="font-medium">Logout</span>
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-gray-100 bg-white animate-slide-up">
                    <div className="container-custom py-6 space-y-2">
                        {isAuthenticated && navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setMobileMenuOpen(false)}
                                className={clsx(
                                    'flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-colors',
                                    isActivePath(item.path)
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-700 hover:bg-gray-100'
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </Link>
                        ))}

                        <div className="pt-4">
                            <ConnectButton.Custom>
                                {({ account, chain, openConnectModal, mounted }) => {
                                    if (!mounted || !account || !chain) {
                                        return (
                                            <button onClick={openConnectModal} className="w-full btn-primary">
                                                Connect Wallet
                                            </button>
                                        );
                                    }
                                    return null;
                                }}
                            </ConnectButton.Custom>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
