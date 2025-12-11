import express from 'express';
import { getCurrentUser, createOrUpdateRealtor } from '../controllers/user.controller';

const router = express.Router();

router.get('/me', getCurrentUser);

router.post('/onboarding', createOrUpdateRealtor);

export default router;