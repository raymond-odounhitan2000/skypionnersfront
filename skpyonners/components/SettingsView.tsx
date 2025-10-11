import React, { useState, FC, Dispatch, SetStateAction } from 'react';
import type { UserPreferences } from '../types';
import { IconSettings } from '../constants';

const SettingsView: FC<{ user: UserPreferences; setUser: Dispatch<SetStateAction<UserPreferences>> }> = ({ user, setUser }) => {
    const [tempUser, setTempUser] = useState(user);

    const handleSave = () => {
        setUser(tempUser);
        // Here you would typically save to a backend
    };

    return (
        <div className="p-8">
            <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-gradient-to-r from-slate-500 to-slate-600 rounded-2xl">
                    <IconSettings />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Settings</h1>
                    <p className="text-slate-400">Manage your profile, preferences, and application data.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main settings column */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
                        <h2 className="text-xl font-semibold mb-4 text-white">Profile</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Name</label>
                                <input type="text" value={tempUser.name} onChange={e => setTempUser({...tempUser, name: e.target.value})} className="w-full bg-slate-700 rounded-lg p-3 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                                <input type="email" value={tempUser.email} onChange={e => setTempUser({...tempUser, email: e.target.value})} className="w-full bg-slate-700 rounded-lg p-3 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
                        <h2 className="text-xl font-semibold mb-4 text-white">Preferences</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Data Refresh Interval</label>
                                <select value={tempUser.refreshInterval} onChange={e => setTempUser({...tempUser, refreshInterval: parseInt(e.target.value)})} className="w-full bg-slate-700 rounded-lg p-3 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                                    <option value={5}>5 minutes</option>
                                    <option value={10}>10 minutes</option>
                                    <option value={15}>15 minutes</option>
                                    <option value={30}>30 minutes</option>
                                </select>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-3 text-white">Notification Preferences</h3>
                                <label className="flex items-center bg-slate-700/50 p-3 rounded-lg">
                                    <input type="checkbox" checked={tempUser.notifications.push} onChange={e => setTempUser({...tempUser, notifications: {...tempUser.notifications, push: e.target.checked}})} className="h-5 w-5 rounded bg-slate-600 border-slate-500 text-indigo-500 focus:ring-indigo-500" />
                                    <span className="ml-3 text-white">Enable Push Notifications</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right sidebar */}
                <div className="space-y-8">
                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
                        <h2 className="text-xl font-semibold mb-4 text-white">Usage Statistics</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400">Favorite Locations</span>
                                <span className="font-bold text-lg text-indigo-400">{user.favoriteLocations.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400">Days Active</span>
                                <span className="font-bold text-lg text-indigo-400">24</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
                        <h2 className="text-xl font-semibold mb-4 text-white">Data & Privacy</h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400">Data Source</span>
                                <a href="#" className="text-indigo-400 hover:underline">Open-Meteo</a>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400">Storage</span>
                                <span className="text-slate-300">Local Storage</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-center">
                        <button onClick={handleSave} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors w-full">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;
