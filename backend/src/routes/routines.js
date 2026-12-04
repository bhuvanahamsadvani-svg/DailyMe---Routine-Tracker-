import express from 'express';
import {
  createRoutine,
  deleteRoutine,
  getRoutines,
  updateRoutine,
} from '../controllers/routineController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all /api/routines endpoints with JWT authentication
router.use(protect);

router.get('/', getRoutines);
router.post('/', createRoutine);
router.put('/:id', updateRoutine);
router.delete('/:id', deleteRoutine);

export default router;
