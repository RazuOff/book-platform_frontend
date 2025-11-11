// src/components/Footer.jsx
import React from 'react';
import { BookOpen, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-gray-800 text-white mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <BookOpen className="h-6 w-6" />
                        <span className="text-lg font-bold">BookPlatform</span>
                    </div>

                    <div className="text-sm text-gray-400">
                        © 2025 Платформа для писателей и читателей
                    </div>

                    <div className="flex items-center space-x-1 text-sm text-gray-400">
                        <span>Сделано с</span>
                        <Heart className="h-4 w-4 text-red-500 fill-current" />
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;