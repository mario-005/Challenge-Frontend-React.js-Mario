import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../hooks/useQuiz';
import { storage, KEYS } from '../utils/localStorage';
import Navbar from '../components/Navbar';
import Timer from '../components/Timer';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';

export default function Quiz() {
  const navigate = useNavigate();
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef(null);
  const {
    questions,
    currentQuestion,
    currentIndex,
    answers,
    timeLeft,
    status,
    error,
    totalQuestions,
    selectAnswer,
    goToQuestion,
    startNewQuiz,
    canGoPrev,
    canGoNext,
  } = useQuiz();
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter(
    (question, index) => answers[index] === question.correct_answer
  ).length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  useEffect(() => {
    const user = storage.get(KEYS.USER);
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (status === 'completed') {
      navigate('/result');
    }
  }, [status, navigate]);

  useEffect(() => {
    if (error?.includes('429') || error?.includes('Terlalu banyak')) {
      setCooldown(5);
      cooldownRef.current = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(cooldownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (cooldownRef.current) clearInterval(cooldownRef.current);
      };
    }
  }, [error]);

  if (status === 'idle') {
    return (
      <div className="page quiz-page">
        <Navbar />
        <div className="quiz-content">
          <div className="card quiz-card">
            <p className="quiz-error">{error || 'Belum ada sesi quiz aktif.'}</p>
            <button
              className="btn btn--primary"
              onClick={startNewQuiz}
              disabled={cooldown > 0}
            >
              {cooldown > 0 ? `Tunggu ${cooldown}s` : 'Mulai Quiz Baru'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="page quiz-page">
        <Navbar />
        <div className="quiz-content">
          <div className="card quiz-card">
            <div className="loading">
              <div className="loading__spinner" />
              <p>Memuat soal...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page quiz-page">
      <Navbar />
      <div className="quiz-content">
        <div className="quiz-shell" id="quiz">
          <main className="quiz-main" aria-label="Pertanyaan kuis">
            <div className="quiz-title-row">
              <h1>Medical Quiz</h1>
              <Timer timeLeft={timeLeft} />
            </div>
            <ProgressBar current={currentIndex + 1} total={totalQuestions} />

            <QuestionCard
              question={currentQuestion}
              currentIndex={currentIndex}
              totalQuestions={totalQuestions}
              onAnswer={selectAnswer}
              selectedAnswer={answers[currentIndex]}
            />

            <div className="quiz-nav">
              <button
                className={`btn btn--outline ${!canGoPrev ? 'btn--disabled' : ''}`}
                onClick={() => goToQuestion(currentIndex - 1)}
                disabled={!canGoPrev}
              >
                Previous
              </button>
              <button
                className={`btn btn--primary ${!canGoNext ? 'btn--disabled' : ''}`}
                onClick={() => goToQuestion(currentIndex + 1)}
                disabled={!canGoNext}
              >
                Next
              </button>
            </div>
          </main>

          <aside className="quiz-sidebar" aria-label="Ringkasan kuis">
            <div className="score-card">
              <strong>{score}%</strong>
              <span>You got {correctCount} answers correct</span>
            </div>

            <div className="question-list">
              {Array.from({ length: totalQuestions }, (_, i) => {
                const isAnswered = Boolean(answers[i]);
                const isCorrect = isAnswered && answers[i] === questions[i]?.correct_answer;
                const isActive = i === currentIndex;

                return (
                  <button
                    key={i}
                    className={`question-list__item ${isActive ? 'question-list__item--active' : ''}`}
                    onClick={() => goToQuestion(i)}
                    title={`Question ${i + 1}`}
                  >
                    <span
                      className={`question-list__status ${
                        isAnswered
                          ? isCorrect
                            ? 'question-list__status--correct'
                            : 'question-list__status--incorrect'
                          : ''
                      }`}
                      aria-hidden="true"
                    >
                      {isAnswered ? (isCorrect ? '✓' : '×') : ''}
                    </span>
                    <span>Question {i + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="quiz-sidebar__meta">
              {answeredCount}/{totalQuestions} answered
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
