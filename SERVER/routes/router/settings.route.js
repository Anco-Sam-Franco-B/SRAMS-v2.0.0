import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { getSchoolProfile, updateSchoolProfile } from '../../controllers/settings.controller.js';

const router = express.Router();

router.get('/school-profile', authenticate, isAdmin, getSchoolProfile);
router.put('/school-profile', authenticate, isAdmin, updateSchoolProfile);

export default router;