import { Router } from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { UploadImageBody } from "@workspace/api-zod";
import { requireAdminOrSeller } from "../middlewares/requireAuth";

const router = Router();

router.post("/upload", requireAdminOrSeller, async (req, res): Promise<void> => {
  const parsed = UploadImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageData, filename } = parsed.data;

  // If already an HTTP/HTTPS URL, return as-is
  if (imageData.startsWith("http://") || imageData.startsWith("https://") || imageData.startsWith("/images/")) {
    res.json({ url: imageData });
    return;
  }

  // Handle data URL (e.g. data:image/png;base64,....)
  if (imageData.startsWith("data:image/")) {
    try {
      const match = imageData.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (match) {
        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const base64Data = match[2];
        const buffer = Buffer.from(base64Data, "base64");

        // Validate max size (10MB)
        if (buffer.length > 10 * 1024 * 1024) {
          res.status(400).json({ error: "Image size exceeds maximum limit of 10MB" });
          return;
        }

        const uploadDir = path.resolve(process.cwd(), "artifacts", "bhaskar-jewellery", "public", "images", "uploads");
        try {
          fs.mkdirSync(uploadDir, { recursive: true });
        } catch {}

        const hash = crypto.randomBytes(8).toString("hex");
        const cleanName = (filename ? path.parse(filename).name.replace(/[^a-zA-Z0-9_-]/g, "_") : "jewellery") + `_${hash}.${ext}`;
        const filePath = path.join(uploadDir, cleanName);

        fs.writeFileSync(filePath, buffer);
        res.json({ url: `/images/uploads/${cleanName}` });
        return;
      }
    } catch (e) {
      // If disk write fails, return data URL directly so image is never lost
      res.json({ url: imageData });
      return;
    }
  }

  res.json({ url: imageData });
});

export default router;
