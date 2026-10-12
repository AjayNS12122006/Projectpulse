import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, X } from "lucide-react";
import api from "../services/api.js";

export default function ImageUpload({ value, onChange, round = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");

    const data = new FormData();
    data.append("image", file);

    setUploading(true);
    try {
      const res = await api.post("/upload", data);
      onChange(res.data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const shape = round ? "h-24 w-24 rounded-full" : "h-40 w-full rounded-lg";

  return (
    <div className="flex items-center gap-4">
      <div className={`${shape} flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 ${round ? "" : "max-w-xs"}`}>
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus size={26} className="text-slate-400" />
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-secondary !py-2"
        >
          {uploading ? "Uploading..." : value ? "Change image" : "Upload image"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
          >
            <X size={13} /> Remove
          </button>
        )}
      </div>
    </div>
  );
}