import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  data: string | Blob | (() => string | Blob);
  filename: string;
  mime?: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}

/** Generates a file in-browser (object URL) — nothing is uploaded. */
const DownloadButton = ({ data, filename, mime = "text/plain;charset=utf-8", label = "Download", className, disabled }: Props) => {
  const save = () => {
    const d = typeof data === "function" ? data() : data;
    const blob = d instanceof Blob ? d : new Blob([d], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <button type="button" onClick={save} disabled={disabled} className={cn("lab-btn-ghost", className)}>
      <Download />
      <span>{label}</span>
    </button>
  );
};

export default DownloadButton;
