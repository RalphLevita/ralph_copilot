import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  // Allow only text/markdown for Phase 2 (keep it simple)
  const allowed = ["text/plain", "text/markdown"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json(
      { error: "Only .txt or .md files for now" },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadsDir = path.join(process.cwd(), "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = path.join(uploadsDir, `${Date.now()}-${safeName}`);

  await fs.writeFile(filePath, buffer);

  return NextResponse.json({
    ok: true,
    filename: path.basename(filePath),
  });
}
