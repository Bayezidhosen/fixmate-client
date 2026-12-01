import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest, verifyToken } from '../middleware/auth.ts';
import { stripMongoOperators } from '../security.ts';

const router = Router();
const UPLOAD_DIR = path.resolve(process.cwd(), '.data', 'uploads');

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const uploadSchema = z.object({
  dataUrl: z.string().min(20, 'Image data is required'),
  fileName: z.string().max(120).optional(),
});

router.post('/', verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = uploadSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid image payload' });
    return;
  }

  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    parsed.data.dataUrl
  );
  if (!match) {
    res.status(400).json({ error: 'Only JPEG, PNG, and WEBP image uploads are supported.' });
    return;
  }

  const mimeType = match[1].toLowerCase();
  const base64Data = match[2];
  const ext = ALLOWED_MIME_EXT[mimeType];
  if (!ext) {
    res.status(400).json({ error: 'Unsupported image format.' });
    return;
  }

  const buffer = Buffer.from(base64Data, 'base64');
  if (buffer.byteLength > 5 * 1024 * 1024) {
    res.status(413).json({ error: 'Image size must be 5 MB or less.' });
    return;
  }

  // Upload to ImgBB API from the server when IMGBB_API_KEY is configured
  const imgbbKey = process.env.IMGBB_API_KEY?.trim();
  if (imgbbKey) {
    try {
      const form = new URLSearchParams();
      form.append('key', imgbbKey);
      form.append('image', base64Data);

      const response = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      });

      const result = (await response.json()) as {
        success?: boolean;
        data?: { url?: string; display_url?: string };
        error?: { message?: string };
      };

      if (response.ok && result.success && (result.data?.display_url || result.data?.url)) {
        res.json({
          url: result.data.display_url || result.data.url,
          provider: 'imgbb',
        });
        return;
      }
      console.warn('[FixMate Upload] ImgBB upload failed, falling back to local storage:', result.error);
    } catch (err) {
      console.warn('[FixMate Upload] ImgBB error, falling back to local storage:', err);
    }
  }

  // Local server upload fallback with strict path confinement
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  const safeName = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}.${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, safeName);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  res.json({
    url: `/api/uploads/${safeName}`,
    provider: 'local',
  });
});

export function serveUploadedFile(req: Request, res: Response): void {
  const filename = req.params.filename;
  if (!/^[A-Za-z0-9_.-]+\.(jpg|png|webp)$/.test(filename)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }
  res.sendFile(resolvedPath);
}

export default router;
