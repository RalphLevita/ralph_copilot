"use client";

import { useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>("");

  const upload = async () => {
    if (!file) return;

    setStatus("Uploading...");

    const form = new FormData();
    form.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: form,
    });

    const data = await res.json();

    if (!res.ok) {
      setStatus(data.error || "Upload failed");
      return;
    }

    setStatus(`Uploaded: ${data.filename}`);
    setFile(null);
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold">Upload a file</h1>

      <input
        type="file"
        accept=".txt,.md,text/plain,text/markdown"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button
        onClick={upload}
        className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
        disabled={!file}
      >
        Upload
      </button>

      {status && <p className="text-sm">{status}</p>}
    </div>
  );
}
