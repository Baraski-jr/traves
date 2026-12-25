import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';

export default Router()
  .post('/register', c.register)
  .post('/login', c.login);
