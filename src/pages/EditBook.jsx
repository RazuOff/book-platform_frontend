// src/pages/EditBook.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { bookApi, uploadApi, fileUrl, chapterApi } from '../services/api';
import Toast from '../components/Toast';

const EditBook = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const { data: book, isLoading } = useQuery(['book', id], () => bookApi.getById(id));
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        title: '',
        author: '',
        description: '',
        genre: 'fantasy',
        visibility: 'public',
        coverUrl: '',
        content: ''
    });
    const [coverFile, setCoverFile] = useState(null);
    const [chapters, setChapters] = useState([]);
    const [newChapter, setNewChapter] = useState({ title: '', content: '' });
    const [isCreatingChapter, setIsCreatingChapter] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        if (book) {
            setForm({
                title: book.title || '',
                author: book.author || '',
                description: book.description || '',
                genre: book.genre || 'fantasy',
                visibility: book.visibility || 'public',
                coverUrl: book.coverUrl || '',
                content: book.content || ''
            });
            // load chapters
            loadChapters();
        }
    }, [book]);

    const mutation = useMutation((payload) => bookApi.update(id, payload), {
        onSuccess: (updated) => {
            qc.setQueryData(['book', id], updated);
        }
    });

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const onSave = async () => {
        setError('');
        setSaving(true);
        try {
            let coverUrl = form.coverUrl;
            if (coverFile) {
                const { url } = await uploadApi.uploadCover(coverFile);
                coverUrl = url;
            }
            const payload = {
                title: form.title,
                description: form.description,
                genre: form.genre,
                visibility: form.visibility,
                coverUrl,
                content: form.content
            };
            await mutation.mutateAsync(payload);
            await loadChapters();
            setToastMessage('Изменения успешно сохранены!');
            setToastOpen(true);
        } catch (e) {
            setError(e.message || 'Не удалось сохранить изменения');
        } finally {
            setSaving(false);
        }
    };

    const loadChapters = async () => {
        try {
            const ch = await bookApi.getChapters(id);
            setChapters(ch || []);
        } catch (e) {
            setChapters([]);
        }
    };

    const addChapter = async () => {
        if (!newChapter.title.trim()) return;
        setIsCreatingChapter(true);
        setError('');
        try {
            const created = await chapterApi.create(id, { title: newChapter.title, content: newChapter.content || '' });
            await loadChapters();
            setNewChapter({ title: '', content: '' });
            setIsCreatingChapter(false);
            setToastMessage('Глава успешно создана!');
            setToastOpen(true);
        } catch (e) {
            setError(e.message || 'Не удалось создать главу');
            setIsCreatingChapter(false);
        }
    };

    const deleteChapter = async (chapterId) => {
        try {
            await chapterApi.remove(chapterId);
            setChapters((prev) => prev.filter(c => c.id !== chapterId));
            setToastMessage('Глава успешно удалена!');
            setToastOpen(true);
        } catch (e) {
            setError(e.message || 'Не удалось удалить главу');
        }
    };

    if (isLoading) return <div className="text-center py-8">Загрузка...</div>;
    if (!book) return <div className="text-center py-8">Книга не найдена</div>;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Редактирование книги: {book.title}</h1>
                <button onClick={() => navigate(`/book/${id}`)} className="px-4 py-2 border rounded">
                    Просмотр
                </button>
            </div>
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{error}</div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
                        <input name="title" value={form.title} onChange={onChange}
                               className="w-full border rounded px-3 py-2" />
                    </div>
                    {/* Автор привязан к имени профиля и меняется автоматически */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Жанр</label>
                        <select name="genre" value={form.genre} onChange={onChange}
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
                        <select name="visibility" value={form.visibility} onChange={onChange}
                                className="w-full border rounded px-3 py-2">
                            <option value="public">Публичная</option>
                            <option value="private">Приватная</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Обложка</label>
                        {form.coverUrl ? (
                            <img src={fileUrl(form.coverUrl)} alt="cover" className="w-40 h-56 object-cover rounded mb-2" />
                        ) : null}
                        <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                               className="w-full border rounded px-3 py-2" />
                        <p className="text-xs text-gray-500 mt-1">Поддерживаются: JPG, PNG, WEBP.</p>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                    <textarea name="description" rows={8} value={form.description} onChange={onChange}
                              className="w-full border rounded px-3 py-2" />
                </div>
            </div>
            {/* Поле содержания книги удалено. Контент вводится в главах. */}

            <div className="mt-8">
                <h2 className="text-xl font-semibold mb-3">Главы</h2>
                <div className="bg-white border rounded p-4 space-y-4">
                    {/* Форма создания новой главы */}
                    <div className="border-b pb-4">
                        <div className="flex gap-4 mb-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Название главы</label>
                                <input 
                                    value={newChapter.title} 
                                    onChange={(e) => setNewChapter({...newChapter, title: e.target.value})}
                                    className="w-full border rounded px-3 py-2" 
                                    placeholder="Например: Глава 1" 
                                />
                            </div>
                            <div className="flex items-end">
                                <button 
                                    type="button" 
                                    onClick={addChapter} 
                                    disabled={!newChapter.title.trim() || isCreatingChapter}
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                                >
                                    {isCreatingChapter ? 'Создание...' : 'Добавить главу'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Список существующих глав */}
                    <div className="space-y-2">
                        {chapters.length === 0 ? (
                            <div className="text-gray-500 text-center py-4">Глав пока нет. Создайте первую главу.</div>
                        ) : (
                            chapters.map((ch) => (
                                <div key={ch.id} className="flex items-center justify-between border rounded p-3 hover:bg-gray-50">
                                    <div className="flex-1">
                                        <div className="font-medium">{ch.title || 'Без названия'}</div>
                                        {ch.content && (
                                            <div className="text-sm text-gray-500 mt-1 line-clamp-1">
                                                {ch.content.substring(0, 100)}{ch.content.length > 100 ? '...' : ''}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            to={`/book/${id}/chapter/${ch.id}/edit`}
                                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                        >
                                            Редактировать
                                        </Link>
                                        <button 
                                            type="button" 
                                            onClick={() => deleteChapter(ch.id)} 
                                            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded border border-red-200"
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
            <div className="flex justify-end mt-6">
                <button onClick={onSave} disabled={saving || mutation.isLoading}
                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                    {saving || mutation.isLoading ? 'Сохранение...' : 'Сохранить'}
                </button>
            </div>
            <Toast open={toastOpen} message={toastMessage} onClose={() => setToastOpen(false)} type="success" />
        </div>
    );
};

export default EditBook;

