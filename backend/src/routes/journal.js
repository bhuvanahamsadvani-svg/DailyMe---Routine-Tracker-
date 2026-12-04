import express from 'express';
import {
  createJournalEntry,
  deleteJournalEntry,
  getJournalEntries,
  updateJournalEntry,
} from '../controllers/journalController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all /api/journal endpoints with JWT authentication
router.use(protect);

router.get('/', getJournalEntries);
router.post('/', createJournalEntry);
router.put('/:id', updateJournalEntry);
router.delete('/:id', deleteJournalEntry);

export default router;
