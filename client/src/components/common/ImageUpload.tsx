import { useState, useRef } from 'react';

interface Props {
  currentImage?: string | null;
  onUpload: (file: File) => Promise<void>;
}

export default function ImageUpload({ currentImage, onUpload }: Props) {
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await onUpload(file);
      setPreview(URL.createObjectURL(file));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors min-h-[120px] flex items-center justify-center"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {uploading ? (
        <p className="text-slate-500 text-sm">Uploading...</p>
      ) : preview ? (
        <img src={preview} alt="Question Image" className="max-h-48 rounded-md object-contain" />
      ) : (
        <p className="text-slate-400 text-sm">Click to upload image(optional)</p>
      )}
    </div>
  );
}
