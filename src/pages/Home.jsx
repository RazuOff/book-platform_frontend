// src/pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import BookCard from '../components/BookCard';
import { TrendingUp, Clock } from 'lucide-react';
import { bookApi } from '../services/api';

const Home = () => {
    const { data: popularBooks } = useQuery('popularBooks', bookApi.getPopular);
    const { data: newBooks } = useQuery('newBooks', bookApi.getNew);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Герой секция */}
            <section className="mb-12 text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    Платформа для писателей и читателей
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                    Создавайте, публикуйте и читайте книги. Присоединяйтесь к сообществу авторов и читателей.
                </p>
                <div className="flex justify-center space-x-4">
                    <Link
                        to="/create"
                        className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                    >
                        Начать писать
                    </Link>
                    <Link
                        to="/library"
                        className="px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                    >
                        Найти книги
                    </Link>
                </div>
            </section>

            {/* Популярные книги */}
            <section className="mb-12">
                <div className="flex items-center mb-6">
                    <TrendingUp className="h-6 w-6 text-orange-500 mr-2" />
                    <h2 className="text-2xl font-bold text-gray-900">Популярные сейчас</h2>
                </div>
                <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(173px, 1fr))' }}>
                    {popularBooks?.map(book => (
                        <BookCard key={book.id} book={book} />
                    ))}
                </div>
            </section>

            {/* Новинки */}
            <section>
                <div className="flex items-center mb-6">
                    <Clock className="h-6 w-6 text-green-500 mr-2" />
                    <h2 className="text-2xl font-bold text-gray-900">Новые поступления</h2>
                </div>
                <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(173px, 1fr))' }}>
                    {newBooks?.map(book => (
                        <BookCard key={book.id} book={book} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;