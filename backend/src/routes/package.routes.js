import { Router } from 'express';
import * as c from '../controllers/package.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const admin = [requireAuth, requireRole('admin')];

export default Router()
  .get('/', c.list)
  .get('/:id', c.get)
  .post('/', admin, c.create)
  .put('/:id', admin, c.update)
  .delete('/:id', admin, c.remove);
