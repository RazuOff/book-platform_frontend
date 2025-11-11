// src/pages/CreateBook.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookApi, uploadApi } from '../services/api';
import Toast from '../components/Toast';

const CreateBook = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [form, setForm] = useState({
        title: '',
        description: '',
        genre: 'fantasy',
        visibility: 'public',
    });
    const [coverFile, setCoverFile] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((s) => ({ ...s, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            let coverUrl = '';
            if (coverFile) {
                const { url } = await uploadApi.uploadCover(coverFile);
                coverUrl = url;
            }
            const created = await bookApi.create({ ...form, coverUrl });
            setToastMessage('Книга успешно создана!');
            setToastOpen(true);
            setTimeout(() => {
                navigate(`/book/${created.id}/edit`, { replace: true });
            }, 1000);
        } catch (err) {
            setError(err.message || 'Не удалось создать книгу');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Создать книгу</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                    <input name="title" required value={form.title} onChange={handleChange}
                           className="w-full border rounded px-3 py-2" placeholder="Введите название" />
                </div>

                {/* Автор подставляется автоматически из профиля на сервере */}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                    <textarea name="description" rows={4} value={form.description} onChange={handleChange}
                              className="w-full border rounded px-3 py-2" placeholder="Краткое описание" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Жанр</label>
                        <select name="genre" value={form.genre} onChange={handleChange}
                                className="w-full border rounded px-3 py-2">
                            <option value="fantasy">Фэнтези</option>
                            <option value="adventure">Приключения</option>
                            <option value="romance">Роман</option>
                            <option value="detective">Детектив</option>
                            <option value="sci-fi">Научная фантастика</option>
                            <option value="thriller">Триллер</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Видимость</label>
                        <select name="visibility" value={form.visibility} onChange={handleChange}
                                className="w-full border rounded px-3 py-2">
                            <option value="public">Публичная</option>
                            <option value="private">Приватная</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Обложка</label>
                    <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                           className="w-full border rounded px-3 py-2" />
                    <p className="text-xs text-gray-500 mt-1">Поддерживаются: JPG, PNG, WEBP. Можно оставить пустым.</p>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={isLoading}
                            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                        {isLoading ? 'Создание...' : 'Создать книгу'}
                    </button>
                </div>
            </form>
            <Toast open={toastOpen} message={toastMessage} onClose={() => setToastOpen(false)} type="success" />
        </div>
    );
};

export default CreateBook;