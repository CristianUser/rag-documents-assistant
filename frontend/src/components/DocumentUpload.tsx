import { useState, useCallback, type DragEvent } from "react";
import { Upload, X, FileUp, Loader2 } from "lucide-react";
import { uploadDocument } from "../api/client";

interface Props {
  onClose: () => void;
  onUploaded: () => void;
}

export function DocumentUpload({ onClose, onUploaded }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        setError("Only PDF files are accepted.");
        return;
      }

      setError(null);
      setUploading(true);
      setProgress(`Processing ${file.name}...`);

      try {
        await uploadDocument(file);
        onUploaded();
      } catch (e: any) {
        setError(e.message || "Upload failed");
      } finally {
        setUploading(false);
        setProgress(null);
      }
    },
    [onUploaded]
  );

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Upload Document</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={() => setIsDragging(false)}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              isDragging
                ? "border-blue-400 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 size={32} className="text-blue-500 animate-spin" />
                <p className="text-sm text-gray-600">{progress}</p>
              </div>
            ) : (
              <>
                <FileUp
                  size={32}
                  className={`mx-auto mb-3 ${isDragging ? "text-blue-500" : "text-gray-300"}`}
                />
                <p className="text-sm text-gray-600 mb-1">
                  Drag & drop a PDF here, or{" "}
                  <label className="text-blue-600 cursor-pointer hover:underline font-medium">
                    browse
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                      }}
                    />
                  </label>
                </p>
                <p className="text-xs text-gray-400">PDF files only</p>
              </>
            )}
          </div>

          {error && (
            <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
