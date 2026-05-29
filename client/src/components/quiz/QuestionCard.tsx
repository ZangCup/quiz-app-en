import type { Question } from '../../types';
import OptionList from './OptionList';

interface Props {
  question: Question;
  showCorrect?: boolean;
  selectedOptions?: string[];
  onSelect?: (labels: string[]) => void;
  disabled?: boolean;
}

export default function QuestionCard({
  question,
  showCorrect = false,
  selectedOptions = [],
  onSelect,
  disabled = false,
}: Props) {
  const isMulti = question.type === 'multi_choice';

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
      {question.image_url && (
        <img
          src={question.image_url}
          alt="Question Image"
          className="max-h-64 rounded-lg object-contain mx-auto"
        />
      )}
      <div className="flex items-start gap-3">
        <span className="text-sm font-medium text-white bg-indigo-600 px-2 py-0.5 rounded-full mt-1 shrink-0">
          {isMulti ? 'Multi' : 'Single'}
        </span>
        <p className="text-lg font-medium text-slate-800">{question.content}</p>
      </div>
      <div className="text-sm text-slate-500">Points: {question.points} pts</div>
      <OptionList
        options={question.options}
        isMulti={isMulti}
        showCorrect={showCorrect}
        selectedOptions={selectedOptions}
        onSelect={onSelect}
        disabled={disabled}
      />
    </div>
  );
}
