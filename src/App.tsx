import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SolvePage from './pages/SolvePage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/problems/:problemSlug" element={<SolvePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
