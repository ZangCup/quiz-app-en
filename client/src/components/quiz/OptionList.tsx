import type { QuestionOption } from '../../types';

interface Props {
  options: QuestionOption[];
  isMulti: boolean;
  showCorrect?: boolean;
  selectedOptions?: string[];
  onSelect?: (labels: string[]) => void;
  disabled?: boolean;
}

export default function OptionList({
  options,
  isMulti,
  showCorrect = false,
  selectedOptions = [],
  onSelect,
  disabled = false,
}: Props) {
  const handleClick = (label: string) => {
    if (disabled || !onSelect) return;

    if (isMulti) {
      const next = selectedOptions.includes(label)
        ? selectedOptions.filter((l) => l !== label)
        : [...selectedOptions, label];
      onSelect(next);
    } else {
      onSelect([label]);
    }
  };

  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const isSelected = selectedOptions.includes(opt.order_label);
        const isCorrect = showCorrect && opt.is_correct === 1;
        const isWrongSelection = showCorrect && isSelected && opt.is_correct === 0;

        let borderColor = 'border-slate-200';
        let bgColor = 'bg-white hover:bg-slate-50';
        if (showCorrect && isCorrect) {
          borderColor = 'border-green-400';
          bgColor = 'bg-green-50';
        }
        if (isWrongSelection) {
          borderColor = 'border-red-400';
          bgColor = 'bg-red-50';
        }
        if (!showCorrect && isSelected) {
          borderColor = 'border-indigo-400';
          bgColor = 'bg-indigo-50';
        }

        return (
          <button
            key={opt.order_label}
            onClick={() => handleClick(opt.order_label)}
            disabled={disabled}
            className={`w-full text-left p-3 rounded-lg border-2 transition-colors flex items-center gap-3 ${borderColor} ${bgColor} ${
              disabled && !showCorrect ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <span
              className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                isSelected && !showCorrect
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {opt.order_label}
            </span>
            <span className="text-slate-700">{opt.content}</span>
            {showCorrect && isCorrect && (
              <span className="ml-auto text-green-600 text-sm font-medium">✓ Correct</span>
            )}
            {isWrongSelection && (
              <span className="ml-auto text-red-600 text-sm font-medium">✗</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
