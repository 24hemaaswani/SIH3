import express from 'express';
import StateController from '../controllers/stateController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/states', StateController.getAllStates);
router.get('/state-admins', StateController.getAllStateAdmins);

// Protected routes
router.use(authMiddleware);
router.get('/states/:state_id/districts', StateController.getDistricts);
router.get('/districts/:district_id/gp', StateController.getGPs);
router.get('/district-admins', StateController.getDistrictAdmins);
router.delete('/district-admins/:userId', StateController.deleteDistrictAdmin);
router.delete('/state-admins/:userId', StateController.deleteStateAdmin);

export default router;
