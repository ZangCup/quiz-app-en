import type { LeaderboardEntry } from '../../types';

interface Props {
  entries: LeaderboardEntry[];
  highlightUserId?: number;
  title?: string;
}

export default function Leaderboard({ entries, highlightUserId, title = 'Leaderboard' }: Props) {
  const sorted = [...entries].sort((a, b) => b.total_score - a.total_score);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-indigo-600 text-white font-semibold text-lg">{title}</div>
      <div className="divide-y divide-slate-100">
        {sorted.length === 0 ? (
          <div className="px-6 py-8 text-center text-slate-400">No data</div>
        ) : (
          sorted.map((entry, i) => {
            const rank = i + 1;
            const isHighlighted = highlightUserId === entry.user_id;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '';

            return (
              <div
                key={entry.user_id}
                className={`px-6 py-3 flex items-center gap-4 ${
                  isHighlighted ? 'bg-indigo-50' : ''
                }`}
              >
                <span className="w-8 text-center font-bold text-slate-500">
                  {medal || rank}
                </span>
                <span className={`flex-1 font-medium ${isHighlighted ? 'text-indigo-600' : 'text-slate-700'}`}>
                  {entry.username}
                  {isHighlighted && <span className="text-xs text-indigo-400 ml-1">((You))</span>}
                </span>
                <span className="text-sm text-slate-500">{entry.correct_count} correct</span>
                <span className="font-bold text-indigo-600 w-16 text-right">{entry.total_score} pts</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
