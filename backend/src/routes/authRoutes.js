import express from 'express';
import AuthController from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // Assuming authMiddleware is in this path

const router = express.Router();

router.post('/register-state-admin', AuthController.registerStateAdmin);
router.post('/register-district-admin', authMiddleware, AuthController.registerDistrictAdmin);
router.post('/login', AuthController.login);

export default router;
