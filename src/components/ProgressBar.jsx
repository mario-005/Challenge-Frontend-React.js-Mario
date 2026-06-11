export default function ProgressBar({ current, total }) {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="progress">
      <div className="progress__info">
        <span>Question {current}/{total}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="progress__bar">
        <div
          className="progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
