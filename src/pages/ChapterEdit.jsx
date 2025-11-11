// src/pages/ChapterEdit.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { chapterApi } from '../services/api';
import Toast from '../components/Toast';

const ChapterEdit = () => {
    const { chapterId, id: bookId } = useParams();
    const navigate = useNavigate();
    const { data: initial, isLoading } = useQuery(['chapter', chapterId], () => chapterApi.getOne(chapterId));
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        if (initial) {
            setTitle(initial.title || '');
            setContent(initial.content || '');
        }
    }, [initial]);

    const onSave = async () => {
        setSaving(true);
        setError('');
        try {
            await chapterApi.update(chapterId, { title, content });
            setToastMessage('Глава успешно сохранена!');
            setToastOpen(true);
            setSaving(false);
        } catch (e) {
            setError(e.message || 'Не удалось сохранить главу');
            setSaving(false);
        }
    };

    if (isLoading) return <div className="text-center py-8">Загрузка...</div>;
    if (!initial) return <div className="text-center py-8">Глава не найдена</div>;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Редактирование главы</h1>
                <div className="flex gap-2">
                    <Link to={`/book/${bookId}/edit`} className="px-4 py-2 border rounded">Назад к редактированию</Link>
                    <button onClick={onSave} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">{saving ? 'Сохранение...' : 'Сохранить'}</button>
                </div>
            </div>
            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                    <input value={title} onChange={(e)=>setTitle(e.target.value)} className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Текст главы</label>
                    <textarea value={content} onChange={(e)=>setContent(e.target.value)} rows={24} className="w-full border rounded p-3 font-mono" placeholder="Вставьте текст главы сюда" />
                </div>
            </div>
            <Toast open={toastOpen} message={toastMessage} onClose={() => setToastOpen(false)} type="success" />
        </div>
    );
};

export default ChapterEdit;

