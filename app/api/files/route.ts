import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

// Ensure uploads directory exists
async function ensureUploadsDir() {
  try {
    await fs.access(UPLOADS_DIR);
  } catch {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}

// GET - List all uploaded files
export async function GET() {
  try {
    await ensureUploadsDir();
    
    const files = await fs.readdir(UPLOADS_DIR);
    const fileList = await Promise.all(
      files
        .filter((f) => f.endsWith(".txt") || f.endsWith(".md"))
        .map(async (filename) => {
          const filePath = path.join(UPLOADS_DIR, filename);
          const stats = await fs.stat(filePath);
          const content = await fs.readFile(filePath, "utf-8");
          return {
            name: filename,
            size: stats.size,
            createdAt: stats.birthtime,
            preview: content.slice(0, 100) + (content.length > 100 ? "..." : ""),
          };
        })
    );

    return NextResponse.json({ files: fileList });
  } catch (error) {
    console.error("Error listing files:", error);
    return NextResponse.json({ error: "Failed to list files" }, { status: 500 });
  }
}

// POST - Upload a new file
export async function POST(req: Request) {
  try {
    await ensureUploadsDir();

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const allowedExtensions = [".txt", ".md"];
    const ext = path.extname(file.name).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        { error: "Only .txt and .md files are allowed" },
        { status: 400 }
      );
    }

    // Read file content
    const content = await file.text();
    
    // Save file
    const filePath = path.join(UPLOADS_DIR, file.name);
    await fs.writeFile(filePath, content, "utf-8");

    return NextResponse.json({
      success: true,
      file: {
        name: file.name,
        size: file.size,
      },
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

// DELETE - Delete a file
export async function DELETE(req: Request) {
  try {
    const { filename } = await req.json();

    if (!filename) {
      return NextResponse.json({ error: "Filename required" }, { status: 400 });
    }

    const filePath = path.join(UPLOADS_DIR, filename);
    
    // Security check - ensure file is within uploads directory
    if (!filePath.startsWith(UPLOADS_DIR)) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    await fs.unlink(filePath);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
}
