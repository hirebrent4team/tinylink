import { Router } from 'express';
import { validateTargetUrl, validateCode } from '../validate.js';
import { generateUniqueCode } from '../codegen.js';
import { AppError } from '../middleware/errorHandler.js';

export function linksRouter({ store, baseUrl }) {
  const router = Router();

  router.post('/', (req, res) => {
    const result = validateTargetUrl(req.body?.url);
    if (!result.ok) {
      throw new AppError(400, result.error);
    }

    const code = generateUniqueCode(store);
    store.create(code, result.url);

    res.status(201).json({
      code,
      url: result.url,
      shortUrl: `${baseUrl}/${code}`,
    });
  });

  router.get('/:code', (req, res) => {
    if (!validateCode(req.params.code)) {
      throw new AppError(400, 'invalid code');
    }

    const link = store.find(req.params.code);
    if (!link) {
      throw new AppError(404, 'link not found');
    }

    res.json({
      code: link.code,
      url: link.target_url,
      clickCount: link.click_count,
      createdAt: link.created_at,
    });
  });

  router.delete('/:code', (req, res) => {
    if (!validateCode(req.params.code)) {
      throw new AppError(400, 'invalid code');
    }

    if (!store.remove(req.params.code)) {
      throw new AppError(404, 'link not found');
    }

    res.status(204).end();
  });

  return router;
}
