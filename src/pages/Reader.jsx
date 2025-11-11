// src/pages/Reader.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from 'react-query';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { bookApi } from '../services/api';

const Reader = () => {
    const { id } = useParams();
    const location = useLocation();
    const [fontSize, setFontSize] = useState(16);
    const [theme, setTheme] = useState('light');
    const initialChapter = location.state?.chapterIndex ?? 0;
    const [current, setCurrent] = useState(initialChapter);
    const contentRef = useRef(null);

    const { data: book } = useQuery(['book', id], () => bookApi.getById(id));
    const { data: chapters = [] } = useQuery(['chapters', id], () => bookApi.getChapters(id));

    useEffect(() => {
        if (location.state?.chapterIndex !== undefined) {
            setCurrent(location.state.chapterIndex);
        }
    }, [location.state]);

    useEffect(() => {
        if (contentRef.current) contentRef.current.scrollTop = 0;
    }, [current]);

    if (!book) {
        return <div>Загрузка...</div>;
    }

    return (
        <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
            {/* Панель управления */}
            <div className={`border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="max-w-4xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Link
                                to={`/book/${id}`}
                                className="flex items-center space-x-1 hover:text-blue-500"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Назад к книге</span>
                            </Link>
                            <Link
                                to="/"
                                className="flex items-center space-x-1 hover:text-blue-500"
                            >
                                <Home className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => setFontSize(fontSize - 1)}
                                    disabled={fontSize <= 12}
                                    className="px-2 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                                >
                                    A-
                                </button>
                                <span className="text-sm">{fontSize}px</span>
                                <button
                                    onClick={() => setFontSize(fontSize + 1)}
                                    disabled={fontSize >= 24}
                                    className="px-2 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                                >
                                    A+
                                </button>
                            </div>
                            <select
                                value={theme}
                                onChange={(e) => setTheme(e.target.value)}
                                className="bg-transparent border rounded px-2 py-1"
                            >
                                <option value="light">Светлая</option>
                                <option value="dark">Темная</option>
                                <option value="sepia">Сепия</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Контент */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2">{book.title}</h1>
                    <h2 className="text-xl text-gray-600 dark:text-gray-400 mb-4">{chapters[current]?.title || 'Нет глав'}</h2>
                </div>

                <div
                    ref={contentRef}
                    className={`max-w-none mx-auto whitespace-pre-wrap ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}
                    style={{ fontSize: `${fontSize}px`, lineHeight: '1.8' }}
                >
                    {chapters[current]?.content || 'Пока нет содержания'}
                </div>

                {chapters.length > 1 && (
                    <div className="flex justify-between mt-12 pt-6 border-t dark:border-gray-700">
                        <button
                            onClick={() => setCurrent(c => Math.max(0, c - 1))}
                            disabled={current === 0}
                            className="flex items-center space-x-2 px-4 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            <span>Предыдущая</span>
                        </button>
                        <button
                            onClick={() => setCurrent(c => Math.min(chapters.length - 1, c + 1))}
                            disabled={current === chapters.length - 1}
                            className="flex items-center space-x-2 px-4 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                        >
                            <span>Следующая</span>
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reader;