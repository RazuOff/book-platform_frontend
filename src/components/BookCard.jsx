// src/components/BookCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, User as UserIcon } from 'lucide-react';
import { fileUrl } from '../services/api';

const RatingBadge = ({ average, count }) => {
  const displayAverage = average || 0;
  return (
    <div className="absolute bottom-1.5 right-1.5 bg-black/70 text-white px-1.5 py-0.5 rounded text-xs font-semibold flex items-center gap-0.5">
      <span>★</span>
      <span>{displayAverage.toFixed(1)}</span>
      {count > 0 && <span className="text-[10px] opacity-75">({count})</span>}
    </div>
  );
};

const BookCard = ({ book }) => {
    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 w-full">
            <Link to={`/book/${book.id}`}>
                <div className="w-full aspect-[3/4] bg-white rounded-t-lg overflow-hidden relative">
                    {book.coverUrl ? (
                        <img
                            src={fileUrl(book.coverUrl)}
                            alt={book.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
                            <BookOpen className="h-8 w-8 text-gray-400" />
                        </div>
                    )}
                    <RatingBadge average={book.rating?.average || 0} count={book.rating?.count || 0} />
                </div>
            </Link>

            <div className="p-2.5">
                <Link to={`/book/${book.id}`}>
                    <h3 className="font-semibold text-sm mb-1.5 hover:text-blue-600 line-clamp-2">
                        {book.title}
                    </h3>
                </Link>

                <Link to={`/author/${book.userId}`} className="text-gray-600 text-xs hover:text-blue-600 underline inline-flex items-center gap-1">
                    <UserIcon className="h-3 w-3" />
                    <span>{book.author}</span>
                </Link>
            </div>
        </div>
    );
};

export default BookCard;