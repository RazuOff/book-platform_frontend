// src/pages/Profile.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Edit3, Save, X } from 'lucide-react';
import { useQuery } from 'react-query';
import { bookApi, statsApi } from '../services/api';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = () => {
        updateUser(formData);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData({
            name: user?.name || '',
            email: user?.email || ''
        });
        setIsEditing(false);
    };

    if (!user) {
        return (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Необходимо войти в систему</h1>
                    <p className="text-gray-600">Пожалуйста, войдите в свой аккаунт для просмотра профиля.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Профиль пользователя</h1>
            
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Личная информация</h2>
                    {!isEditing ? (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            <Edit3 className="h-4 w-4" />
                            <span>Редактировать</span>
                        </button>
                    ) : (
                        <div className="flex space-x-2">
                            <button
                                onClick={handleSave}
                                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700"
                            >
                                <Save className="h-4 w-4" />
                                <span>Сохранить</span>
                            </button>
                            <button
                                onClick={handleCancel}
                                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-700"
                            >
                                <X className="h-4 w-4" />
                                <span>Отмена</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Имя
                        </label>
                        {isEditing ? (
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        ) : (
                            <div className="flex items-center space-x-2">
                                <User className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-900">{user.name}</span>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                        </label>
                        {isEditing ? (
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        ) : (
                            <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-900">{user.email}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Статистика</h3>
                    <StatsSection />
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6 mt-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Мои книги</h2>
                </div>
                <MyBooks />
            </div>
        </div>
    );
};

export default Profile;

const StatsSection = () => {
    const { data: stats, isLoading } = useQuery('myStats', statsApi.getMy);
    
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-600">...</div>
                    <div className="text-sm text-gray-600">Опубликованных книг</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">...</div>
                    <div className="text-sm text-gray-600">Прочитанных книг</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-600">...</div>
                    <div className="text-sm text-gray-600">Полученных оценок</div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{stats?.publishedBooks || 0}</div>
                <div className="text-sm text-gray-600">Опубликованных книг</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600">{stats?.readBooks || 0}</div>
                <div className="text-sm text-gray-600">Прочитанных книг</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-purple-600">{stats?.receivedRatings || 0}</div>
                <div className="text-sm text-gray-600">Полученных оценок</div>
            </div>
        </div>
    );
};

const MyBooks = () => {
    const { data, isLoading, error } = useQuery('myBooks', bookApi.getMy);
    if (isLoading) return <div>Загрузка...</div>;
    if (error) return <div className="text-red-600">{error.message}</div>;
    if (!data || data.length === 0) return <div>Пока нет книг</div>;
    return (
        <div className="space-y-3">
            {data.map((b) => (
                <div key={b.id} className="flex items-center justify-between border rounded p-3">
                    <div>
                        <div className="font-medium">{b.title}</div>
                        <div className="text-sm text-gray-600">Жанр: {b.genre || '—'} · Видимость: {b.visibility || '—'}</div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a href={`/book/${b.id}`} className="px-3 py-1 border rounded">Открыть</a>
                        <a href={`/book/${b.id}/edit`} className="px-3 py-1 bg-blue-600 text-white rounded">Редактировать</a>
                    </div>
                </div>
            ))}
        </div>
    );
};