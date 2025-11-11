// src/pages/Book.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { User, Image as ImageIcon, Star } from 'lucide-react';
import { bookApi, fileUrl, libraryApi, ratingApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/Toast';

const LIBRARY_STATUS_LABELS = {
  to_read: 'Буду читать',
  reading: 'Читаю',
  dropped: 'Брошено',
  finished: 'Прочитано',
  favorite: 'Любимые',
};
const LIBRARY_ORDER = ['to_read', 'reading', 'dropped', 'finished', 'favorite'];

const Book = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ left: 0, top: 0, width: undefined });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [libStatus, setLibStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('info'); // info | chapters | comments
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const { data: book, isLoading } = useQuery(['book', id], () => bookApi.getById(id));
  const { data: itemStatusData } = useQuery(
    ['libraryItem', id],
    () => (isAuthenticated && id ? libraryApi.getItem(id) : Promise.resolve(null)),
    { enabled: !!isAuthenticated && !!id }
  );
  const { data: ratingData, refetch: refetchRating } = useQuery(
    ['rating', id],
    () => (id ? ratingApi.get(id) : Promise.resolve(null)),
    { enabled: !!id }
  );
  useEffect(() => {
    if (itemStatusData && typeof itemStatusData.status !== 'undefined') {
      setLibStatus(itemStatusData.status || null);
    }
  }, [itemStatusData]);

  // Закрытие модального окна оценки по ESC
  useEffect(() => {
    if (!ratingModalOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setRatingModalOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [ratingModalOpen]);

  // Закрытие меню кликом вне
  useEffect(() => {
    if (!menuOpen) return;
    function updMenu() {
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setMenuPos({
          left: rect.left,
          top: rect.bottom + window.scrollY + 4,
          width: rect.width || 170,
        });
      }
    }
    updMenu();
    window.addEventListener('resize', updMenu);
    window.addEventListener('scroll', updMenu, true);
    const handleDocClick = (e) => {
      if (buttonRef.current && buttonRef.current.contains(e.target)) return;
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setMenuOpen(false);
    };
    const handleKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', handleDocClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('resize', updMenu);
      window.removeEventListener('scroll', updMenu, true);
      document.removeEventListener('mousedown', handleDocClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  if (isLoading) return <div className="text-center py-8">Загрузка...</div>;
  if (!book) return <div className="text-center py-8">Книга не найдена</div>;

  // Кнопка отображения статуса
  let buttonLabel = 'Добавить в закладки';
  if (libStatus && LIBRARY_STATUS_LABELS[libStatus]) {
    buttonLabel = LIBRARY_STATUS_LABELS[libStatus];
  }

  async function handleStatusClick(status) {
    setSaving(true);
    try {
      await libraryApi.addOrUpdate(book.id, status);
      setLibStatus(status);
      setMenuOpen(false);
      setNotice(`Добавлено в "${LIBRARY_STATUS_LABELS[status]}"`);
      setToastOpen(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      <div className="bg-white rounded-lg shadow-lg overflow-visible p-4 md:p-8 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8">
        {/* Колонка: Обложка + кнопки */}
        <div className="flex flex-col items-center gap-5">
          <div className="w-full aspect-[3/4] bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center mb-2" style={{ maxWidth: 260 }}>
            {book.coverUrl ? (
              <img
                src={fileUrl(book.coverUrl)}
                alt={book.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="h-16 w-16 text-gray-400" />
            )}
          </div>
          <Link
            to={`/read/${book.id}`}
            className="block w-full text-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-lg font-medium mb-2"
          >
            Читать
          </Link>
          {isAuthenticated && (
            <div className="w-full relative flex flex-col items-center">
              <button
                ref={buttonRef}
                disabled={saving}
                onClick={() => setMenuOpen(m => !m)}
                className="block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 text-lg font-medium disabled:opacity-50 text-center"
              >
                {saving ? <span className="animate-pulse">Сохраняем…</span> : buttonLabel}
              </button>
            </div>
          )}
        </div>
        {/* Колонка: Название, автор, описание */}
        <div className="flex flex-col h-full">
        <div className="flex items-start justify-between mb-3">
          <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 flex-1">{book.title}</h1>
          {isAuthenticated && (
            <button
              onClick={() => setRatingModalOpen(true)}
              className="ml-4 flex flex-col items-end cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-1 text-2xl font-bold text-blue-600">
                <Star className="h-6 w-6 fill-blue-600 text-blue-600" />
                <span>{ratingData?.average ? ratingData.average.toFixed(1) : '0.0'}</span>
              </div>
              <div className="text-xs text-gray-500">
                {ratingData?.count || 0} {ratingData?.count === 1 ? 'оценка' : (ratingData?.count || 0) < 5 ? 'оценки' : 'оценок'}
              </div>
            </button>
          )}
          {!isAuthenticated && (
            <div className="ml-4 flex flex-col items-end">
              <div className="flex items-center gap-1 text-2xl font-bold text-blue-600">
                <Star className="h-6 w-6 fill-blue-600 text-blue-600" />
                <span>{ratingData?.average ? ratingData.average.toFixed(1) : '0.0'}</span>
              </div>
              <div className="text-xs text-gray-500">
                {ratingData?.count || 0} {ratingData?.count === 1 ? 'оценка' : (ratingData?.count || 0) < 5 ? 'оценки' : 'оценок'}
              </div>
            </div>
          )}
        </div>
          <div className="flex items-center gap-2 mb-4 text-base text-gray-600">
            <User className="h-5 w-5" />
            <Link to={`/author/${book.userId}`} className="hover:text-blue-600 underline font-medium">{book.author}</Link>
          </div>
        {/* Tabs */}
        <div className="mt-2 border-b border-gray-200 mb-4">
          <div className="flex gap-4">
            {[
              { key: 'info', label: 'Информация' },
              { key: 'chapters', label: 'Главы' },
              { key: 'comments', label: 'Комментарии' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-3 py-2 -mb-px border-b-2 ${activeTab === t.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-600 hover:text-gray-800'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'info' && (
          <div>
            <h2 className="text-xl font-semibold mb-2">Описание</h2>
            <div className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">{book.description}</div>
          </div>
        )}
        {activeTab === 'chapters' && (
          <Chapters bookId={book.id} />
        )}
        {activeTab === 'comments' && (
          <div className="text-gray-700">Комментарии будут здесь.</div>
        )}
        </div>
        {/* Toast */}
        <Toast open={!!toastOpen} message={notice} onClose={() => setToastOpen(false)} type="success" />
      </div>
      {/* POPUP fixed меню статусов (не обрезается родителем) */}
      {isAuthenticated && menuOpen && (
        <div
          ref={menuRef}
          className="z-50 bg-white border rounded shadow animate-fadein"
          style={{ position: 'fixed', left: menuPos.left, top: menuPos.top, minWidth: menuPos.width, width: menuPos.width, maxWidth: 300 }}
        >
          {LIBRARY_ORDER.map(statusKey => (
            <button
              key={statusKey}
              disabled={saving}
              onClick={() => handleStatusClick(statusKey)}
              className={`w-full text-left px-4 py-2 hover:bg-gray-50 ${libStatus === statusKey ? 'bg-blue-50 text-blue-900 font-semibold' : ''}`}
            >
              {LIBRARY_STATUS_LABELS[statusKey]}
            </button>
          ))}
        </div>
      )}

      {/* Модальное окно для выбора оценки */}
      {ratingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={() => setRatingModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Оцените книгу</h2>
              <button
                onClick={() => setRatingModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="flex gap-2 justify-center flex-wrap mb-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => (
                <button
                  key={score}
                  onClick={async () => {
                    try {
                      await ratingApi.set(id, score);
                      refetchRating();
                      setNotice(`Оценка ${score} установлена`);
                      setToastOpen(true);
                      setRatingModalOpen(false);
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  className={`px-4 py-2 text-lg rounded transition-colors flex items-center gap-1 ${
                    ratingData?.userRating?.score === score
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-gray-100 border border-gray-300 hover:bg-blue-50 hover:border-blue-300'
                  }`}
                >
                  <Star className={`h-4 w-4 ${ratingData?.userRating?.score === score ? 'fill-white text-white' : 'text-gray-400'}`} />
                  <span>{score}</span>
                </button>
              ))}
            </div>
            <div className="text-center text-sm text-gray-500">
              {ratingData?.userRating?.score ? (
                <span>Ваша текущая оценка: <strong>{ratingData.userRating.score}</strong></span>
              ) : (
                <span>Выберите оценку от 1 до 10</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Book;

const Chapters = ({ bookId }) => {
  const { data: chapters, isLoading } = useQuery(['chapters', bookId], () => bookApi.getChapters(bookId));
  if (isLoading) return <div>Загрузка...</div>;
  if (!chapters || chapters.length === 0) return <div className="text-gray-600">Глав пока нет.</div>;
  return (
    <div className="space-y-2">
      {chapters.map((ch, idx) => (
        <Link
          key={ch.id}
          to={`/read/${bookId}`}
          state={{ chapterIndex: idx }}
          className="block py-2 px-4 hover:bg-gray-50 rounded"
        >
          {idx + 1}. {ch.title}
        </Link>
      ))}
    </div>
  );
};