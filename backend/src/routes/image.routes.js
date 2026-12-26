import express, { Router } from 'express';
import * as c from '../controllers/image.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { TYPES } from '../services/image.service.js';

export default Router()
  .get('/:id', c.get)
  .post('/', requireAuth, requireRole('admin'), express.raw({ type: TYPES, limit: '2mb' }), c.create);
