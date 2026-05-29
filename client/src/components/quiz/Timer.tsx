interface Props {
  timeLeft: number;
  totalTime: number;
}

export default function Timer({ timeLeft, totalTime }: Props) {
  const progress = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  const isUrgent = timeLeft <= 5;

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            isUrgent ? 'bg-red-500' : 'bg-indigo-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <span
        className={`text-lg font-bold tabular-nums min-w-[3ch] ${
          isUrgent ? 'text-red-500 animate-pulse' : 'text-slate-700'
        }`}
      >
        {timeLeft}s
      </span>
    </div>
  );
}
