import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, KEYS } from '../utils/localStorage';

export default function Login() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = storage.get(KEYS.USER);
    if (savedUser) {
      navigate('/quiz', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = username.trim();

    if (!trimmed) {
      setError('Silakan masukkan username terlebih dahulu');
      return;
    }

    if (trimmed.length < 3) {
      setError('Username minimal 3 karakter');
      return;
    }

    storage.set(KEYS.USER, trimmed);
    navigate('/quiz');
  };

  return (
    <div className="page login-page">
      <div className="card login-card">
        <div className="login-card__header">
          <h1>Quiz App</h1>
          <p>Masukkan username untuk memulai quiz</p>
        </div>
        <form onSubmit={handleSubmit} className="login-card__form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="input"
              placeholder="Contoh: mariowibowo"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              autoFocus
              autoComplete="off"
            />
            {error && <span className="form-error">{error}</span>}
          </div>
          <button type="submit" className="btn btn--primary btn--full">
            Mulai Quiz
          </button>
        </form>
      </div>
    </div>
  );
}
