import { Router } from 'express';
import { validateCode } from '../validate.js';

export function redirectRouter({ store }) {
  const router = Router();

  router.get('/:code', (req, res) => {
    if (!validateCode(req.params.code)) {
      res.status(404).end();
      return;
    }

    const link = store.find(req.params.code);
    if (!link) {
      res.status(404).end();
      return;
    }

    store.recordClick(req.params.code);
    res.redirect(302, link.target_url);
  });

  return router;
}
