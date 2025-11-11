// src/pages/Library.jsx
import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import BookCard from '../components/BookCard';
import { useQuery } from 'react-query';
import { libraryApi } from '../services/api';
import ProtectedRoute from '../components/ProtectedRoute';


const Library = () => {
    const [selectedStatus, setSelectedStatus] = useState('');
    const { data: books = [], isLoading } = useQuery(['myLibrary', selectedStatus], () => libraryApi.list(selectedStatus || undefined));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Моя библиотека</h1>

            {/* Панель статусов */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-8">
                <div className="flex flex-wrap gap-2">
                    {[
                        { key: '', label: 'Все' },
                        { key: 'to_read', label: 'Буду читать' },
                        { key: 'reading', label: 'Читаю' },
                        { key: 'dropped', label: 'Брошено' },
                        { key: 'finished', label: 'Прочитано' },
                        { key: 'favorite', label: 'Любимые' }
                    ].map(btn => (
                        <button
                            key={btn.key || 'all'}
                            onClick={() => setSelectedStatus(btn.key)}
                            className={`px-4 py-2 rounded border ${selectedStatus === btn.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Список книг */}
            {isLoading ? (
                <div>Загрузка...</div>
            ) : (
                <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(173px, 1fr))' }}>
                    {books.map(book => (
                        <BookCard key={book.id} book={book} />
                    ))}
                </div>
            )}

            {!isLoading && books.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-500 text-lg">
                        Книги не найдены.
                    </div>
                </div>
            )}
        </div>
    );
};

export default Library;