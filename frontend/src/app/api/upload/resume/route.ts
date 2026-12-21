import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";

export async function POST(req: Request) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return fail("No resume file provided.", 400);
    }

    const ext = path.extname(file.name).toLowerCase() || ".pdf";
    if (![".pdf", ".doc", ".docx"].includes(ext)) {
      return fail("Only PDF, DOC, or DOCX files are supported.", 422);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const filename = `resume${ext}`;
    const filePath = path.join(uploadsDir, filename);
    await writeFile(filePath, buffer);

    const resumeUrl = `/uploads/${filename}`;
    await getPool().query("UPDATE profile SET resume_url = :url WHERE id = 1", {
      url: resumeUrl,
    });

    return ok({ resume_url: resumeUrl });
  } catch (err) {
    return fail(
      err instanceof Error ? err.message : "Failed to upload resume.",
      500
    );
  }
}
