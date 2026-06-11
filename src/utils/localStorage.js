export const KEYS = {
  USER: 'quiz_user',
  QUESTIONS: 'quiz_questions',
  CURRENT_INDEX: 'quiz_current_index',
  ANSWERS: 'quiz_answers',
  TIME_LEFT: 'quiz_time_left',
  STATUS: 'quiz_status',
};

export const storage = {
  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('LocalStorage error:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  clearQuiz() {
    const keys = [
      KEYS.QUESTIONS,
      KEYS.CURRENT_INDEX,
      KEYS.ANSWERS,
      KEYS.TIME_LEFT,
      KEYS.STATUS,
    ];
    keys.forEach((key) => this.remove(key));
  },

  clearAll() {
    localStorage.clear();
  },
};
