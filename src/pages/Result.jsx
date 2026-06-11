import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, KEYS } from '../utils/localStorage';

export default function Result() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = storage.get(KEYS.USER);
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const questions = storage.get(KEYS.QUESTIONS) || [];
  const answers = storage.get(KEYS.ANSWERS) || {};

  const correctCount = questions.filter(
    (q, i) => answers[i] === q.correct_answer
  ).length;
  const answeredCount = Object.keys(answers).length;
  const total = questions.length;

  const results = {
    total,
    correct: correctCount,
    incorrect: answeredCount - correctCount,
    answered: answeredCount,
    percentage: total > 0 ? Math.round((correctCount / total) * 100) : 0,
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return { label: 'Sempurna!', cls: 'grade-a' };
    if (percentage >= 75) return { label: 'Bagus!', cls: 'grade-b' };
    if (percentage >= 60) return { label: 'Cukup', cls: 'grade-c' };
    if (percentage >= 40) return { label: 'Kurang', cls: 'grade-d' };
    return { label: 'Belajar Lagi', cls: 'grade-e' };
  };

  const grade = getGrade(results.percentage);

  const handleRetry = () => {
    if (loading) return;
    setLoading(true);
    storage.clearQuiz();
    navigate('/quiz');
  };

  const handleLogout = () => {
    storage.clearAll();
    navigate('/login');
  };

  return (
    <div className="page result-page">
      <div className="result-container">
        <div className="card result-card">
          <div className="result-card__header">
            <div className={`result-grade ${grade.cls}`}>
              <span className="result-grade__value">{results.percentage}%</span>
              <span className="result-grade__label">{grade.label}</span>
            </div>
          </div>

          <div className="result-card__stats">
            <div className="stat-item">
              <span className="stat-item__value">{results.total}</span>
              <span className="stat-item__label">Total Soal</span>
            </div>
            <div className="stat-item stat-item--correct">
              <span className="stat-item__value">{results.correct}</span>
              <span className="stat-item__label">Benar</span>
            </div>
            <div className="stat-item stat-item--incorrect">
              <span className="stat-item__value">{results.incorrect}</span>
              <span className="stat-item__label">Salah</span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value">{results.answered}</span>
              <span className="stat-item__label">Dijawab</span>
            </div>
          </div>

          <div className="result-card__actions">
            <button className="btn btn--primary" onClick={handleRetry} disabled={loading}>
              {loading ? 'Memuat...' : 'Ulangi Quiz'}
            </button>
            <button className="btn btn--outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="review-list">
          <h3 className="review-list__title">Review Jawaban</h3>
          {questions.map((q, i) => {
            const userAnswer = answers[i];
            const isCorrect = userAnswer === q.correct_answer;
            const isUnanswered = !userAnswer;

            return (
              <div
                key={i}
                className={`review-item ${isCorrect ? 'review-item--correct' : 'review-item--incorrect'}`}
              >
                <div className="review-item__header">
                  <span className="review-item__number">Soal {i + 1}</span>
                  <span className={`review-item__badge ${isCorrect ? 'badge--correct' : isUnanswered ? 'badge--unanswered' : 'badge--incorrect'}`}>
                    {isCorrect ? 'Benar' : isUnanswered ? 'Tidak dijawab' : 'Salah'}
                  </span>
                </div>
                <p className="review-item__question">{q.question}</p>
                <div className="review-item__answers">
                  <div className="review-answer review-answer--user">
                    <span className="review-answer__label">Jawabanmu:</span>
                    <span className={`review-answer__value ${isCorrect ? 'text-correct' : 'text-incorrect'}`}>
                      {userAnswer || '—'}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="review-answer review-answer--correct">
                      <span className="review-answer__label">Jawaban benar:</span>
                      <span className="review-answer__value text-correct">
                        {q.correct_answer}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
