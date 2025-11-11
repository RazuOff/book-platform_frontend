// src/pages/AuthorBooks.jsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { bookApi } from '../services/api';
import BookCard from '../components/BookCard';

const AuthorBooks = () => {
    const { id } = useParams();
    const { data, isLoading, error } = useQuery(['authorBooks', id], () => bookApi.getByUser(id));

    if (isLoading) return <div className="text-center py-8">Загрузка...</div>;
    if (error) return <div className="text-center py-8 text-red-600">{error.message}</div>;

    const authorName = data && data.length > 0 ? data[0].author : 'Автор';

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Книги автора: {authorName}</h1>
                <Link to="/" className="text-blue-600 hover:text-blue-700">На главную</Link>
            </div>
            {(!data || data.length === 0) ? (
                <div>У автора пока нет книг</div>
            ) : (
                <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(173px, 1fr))' }}>
                    {data.map((b) => (
                        <BookCard key={b.id} book={b} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AuthorBooks;

