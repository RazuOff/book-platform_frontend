// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Library from './pages/Library';
import Book from './pages/Book';
import Reader from './pages/Reader';
import Profile from './pages/Profile';
import CreateBook from './pages/CreateBook';
import EditBook from './pages/EditBook';
import AuthorBooks from './pages/AuthorBooks';
import ChapterEdit from './pages/ChapterEdit';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/global.css';

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Router>
                    <div className="min-h-screen bg-gray-50 flex flex-col">
                        <Header />
                        <main className="flex-1">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route 
                                    path="/library" 
                                    element={
                                        <ProtectedRoute>
                                            <Library />
                                        </ProtectedRoute>
                                    } 
                                />
                                <Route path="/book/:id" element={<Book />} />
                                <Route 
                                    path="/book/:id/edit" 
                                    element={
                                        <ProtectedRoute>
                                            <EditBook />
                                        </ProtectedRoute>
                                    } 
                                />
                                <Route path="/read/:id" element={<Reader />} />
                                <Route path="/author/:id" element={<AuthorBooks />} />
                                <Route 
                                    path="/book/:id/chapter/:chapterId/edit" 
                                    element={
                                        <ProtectedRoute>
                                            <ChapterEdit />
                                        </ProtectedRoute>
                                    } 
                                />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route 
                                    path="/profile" 
                                    element={
                                        <ProtectedRoute>
                                            <Profile />
                                        </ProtectedRoute>
                                    } 
                                />
                                <Route 
                                    path="/create" 
                                    element={
                                        <ProtectedRoute>
                                            <CreateBook />
                                        </ProtectedRoute>
                                    } 
                                />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </Router>
            </AuthProvider>
        </QueryClientProvider>
    );
}

export default App;