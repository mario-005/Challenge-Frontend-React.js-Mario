import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Quiz from '../pages/Quiz';
import Result from '../pages/Result';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/result" element={<Result />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
