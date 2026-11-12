import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/customer/HomePage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shop" element={<HomePage />} />
    </Routes>
  );
}

export default App;