import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/customer/HomePage.jsx';
import ProductListPage from './pages/customer/ProductListPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductListPage />} />
    </Routes>
  );
}