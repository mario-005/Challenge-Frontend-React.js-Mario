export default function QuestionCard({
  question,
  currentIndex,
  totalQuestions,
  onAnswer,
  selectedAnswer,
}) {
  if (!question) return null;

  return (
    <section className="question-card">
      <h2 className="question-card__text">
        <span>Question {currentIndex + 1}/{totalQuestions}:</span> {question.question}
      </h2>
      <div className="question-card__choices">
        {question.choices.map((choice, idx) => {
          const isSelected = selectedAnswer === choice;
          return (
            <button
              key={idx}
              className={`btn btn--choice ${isSelected ? 'btn--selected' : ''}`}
              onClick={() => onAnswer(choice)}
              disabled={!!selectedAnswer}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </section>
  );
}
