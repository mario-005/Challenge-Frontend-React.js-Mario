import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchQuestions } from '../services/triviaApi';
import { storage, KEYS } from '../utils/localStorage';
import { shuffleAnswers } from '../utils/shuffleAnswers';

const TOTAL_TIME = 300;
const TOTAL_QUESTIONS = 10;

export function useQuiz() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);
  const mountedRef = useRef(true);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const restoreOrStartQuiz = useCallback(async () => {
    const savedStatus = storage.get(KEYS.STATUS);

    if (savedStatus === 'active') {
      const savedQuestions = storage.get(KEYS.QUESTIONS);
      const savedIndex = storage.get(KEYS.CURRENT_INDEX);
      const savedAnswers = storage.get(KEYS.ANSWERS);
      const savedTime = storage.get(KEYS.TIME_LEFT);

      if (savedQuestions?.length > 0 && savedIndex < savedQuestions.length) {
        setQuestions(savedQuestions);
        setCurrentIndex(savedIndex ?? 0);
        setAnswers(savedAnswers ?? {});
        setTimeLeft(savedTime ?? TOTAL_TIME);
        setStatus('active');
        return;
      }
    }

    await startNewQuiz();
  }, []);

  const startNewQuiz = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const data = await fetchQuestions(TOTAL_QUESTIONS);
      const processed = data.map((q) => ({
        ...q,
        question: decodeHtmlEntities(q.question),
        correct_answer: decodeHtmlEntities(q.correct_answer),
        incorrect_answers: q.incorrect_answers.map(decodeHtmlEntities),
        choices: shuffleAnswers([
          ...q.incorrect_answers.map(decodeHtmlEntities),
          decodeHtmlEntities(q.correct_answer),
        ]),
      }));

      setQuestions(processed);
      setCurrentIndex(0);
      setAnswers({});
      setTimeLeft(TOTAL_TIME);
      setStatus('active');

      storage.set(KEYS.QUESTIONS, processed);
      storage.set(KEYS.CURRENT_INDEX, 0);
      storage.set(KEYS.ANSWERS, {});
      storage.set(KEYS.TIME_LEFT, TOTAL_TIME);
      storage.set(KEYS.STATUS, 'active');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }, []);

  useEffect(() => {
    restoreOrStartQuiz();
  }, []);

  const selectAnswer = useCallback(
    (answer) => {
      if (status !== 'active') return;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      const newAnswers = { ...answers, [currentIndex]: answer };
      setAnswers(newAnswers);
      storage.set(KEYS.ANSWERS, newAnswers);

      if (currentIndex + 1 >= TOTAL_QUESTIONS) {
        setStatus('completed');
        storage.set(KEYS.STATUS, 'completed');
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    },
    [answers, currentIndex, status]
  );

  const goToQuestion = useCallback(
    (index) => {
      if (index < 0 || index >= TOTAL_QUESTIONS) return;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setCurrentIndex(index);
      storage.set(KEYS.CURRENT_INDEX, index);
    },
    []
  );

  useEffect(() => {
    if (status !== 'active') {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setStatus('completed');
          storage.set(KEYS.STATUS, 'completed');
          storage.set(KEYS.TIME_LEFT, 0);
          return 0;
        }
        const newTime = prev - 1;
        storage.set(KEYS.TIME_LEFT, newTime);
        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status]);

  const correctCount = questions.filter(
    (q, i) => answers[i] === q.correct_answer
  ).length;

  const results = {
    total: questions.length,
    correct: correctCount,
    incorrect: Object.keys(answers).length - correctCount,
    answered: Object.keys(answers).length,
    percentage:
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0,
  };

  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < TOTAL_QUESTIONS - 1;

  return {
    questions,
    currentIndex,
    answers,
    timeLeft,
    status,
    error,
    results,
    totalQuestions: TOTAL_QUESTIONS,
    selectAnswer,
    goToQuestion,
    startNewQuiz,
    canGoPrev,
    canGoNext,
    currentQuestion: questions[currentIndex] || null,
  };
}

function decodeHtmlEntities(text) {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}
