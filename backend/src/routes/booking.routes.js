import { Router } from 'express';
import * as c from '../controllers/booking.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export default Router()
  .use(requireAuth)
  .get('/', c.list)
  .get('/:id', c.get)
  .post('/', requireRole('customer'), c.create)
  .put('/:id', requireRole('customer'), c.update)
  .patch('/:id/status', requireRole('admin'), c.setStatus)
  .delete('/:id', c.remove);
