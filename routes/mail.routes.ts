import express from 'express';
import { scheduleMail } from '../controllers/mail.controller';
const router = express.Router();

router.post('/schedule' , scheduleMail);

export default router;