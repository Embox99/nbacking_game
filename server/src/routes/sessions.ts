import { Router } from 'express';
import { saveSession, getSessions } from '../controllers/sessionController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.post('/', saveSession);
router.get('/', getSessions);

export default router;
