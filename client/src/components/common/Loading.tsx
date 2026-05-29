interface Props {
  text?: string;
}

export default function Loading({ text = 'Loading...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      <p className="text-slate-500 text-sm">{text}</p>
    </div>
  );
}
