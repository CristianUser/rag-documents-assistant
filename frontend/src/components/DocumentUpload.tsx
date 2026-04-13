import { useState, useCallback, type DragEvent } from "react";
import { Upload, FileUp, Loader2, AlertCircle } from "lucide-react";
import { uploadDocument } from "../api/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
}

export function DocumentUpload({ open, onClose, onUploaded }: Props) {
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
      } catch (e: unknown) {
        setError((e as Error).message || "Upload failed");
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
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="size-4" />
            Upload Document
          </DialogTitle>
          <DialogDescription>
            Upload a PDF to use as a reference for your conversations.
          </DialogDescription>
        </DialogHeader>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={() => setIsDragging(false)}
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-muted-foreground/40"
          )}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="size-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">{progress}</p>
            </div>
          ) : (
            <>
              <FileUp
                className={cn(
                  "mx-auto mb-3 size-8",
                  isDragging ? "text-primary" : "text-muted-foreground/40"
                )}
              />
              <p className="text-sm text-muted-foreground mb-1">
                Drag & drop a PDF here, or{" "}
                <label className="text-primary cursor-pointer hover:underline font-medium">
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
              <p className="text-xs text-muted-foreground/60">PDF files only</p>
            </>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2 px-3 py-2 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="size-4 text-destructive mt-0.5 flex-shrink-0" />
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
