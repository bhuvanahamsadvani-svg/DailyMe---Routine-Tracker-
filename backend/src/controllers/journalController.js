import mongoose from 'mongoose';
import Journal from '../models/Journal.js';

function formatJournalResponse(doc) {
  const obj = doc.toObject();
  return {
    id: obj._id.toString(),
    date: obj.date,
    title: obj.title,
    mood: obj.mood || 'Focused',
    content: obj.content,
    gratitude: obj.gratitude || '',
    updatedAt: obj.updatedAt,
  };
}

/**
 * GET /api/journal
 * Returns all journal entries belonging to the authenticated user (newest date first).
 */
export const getJournalEntries = async (req, res) => {
  try {
    const entries = await Journal.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({
      success: true,
      entries: entries.map(formatJournalResponse),
    });
  } catch (error) {
    console.error('Get journal entries error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load journal entries.',
    });
  }
};

/**
 * POST /api/journal
 * Creates a new journal entry owned by the authenticated user.
 */
export const createJournalEntry = async (req, res) => {
  try {
    const { date, title, mood, content, gratitude } = req.body;

    if (!date || !title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Date, title, and journal content are required.',
      });
    }

    const entry = await Journal.create({
      user: req.user._id,
      date,
      title: title.trim(),
      mood: mood || 'Focused',
      content: content.trim(),
      gratitude: (gratitude || '').trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Journal entry created successfully.',
      entry: formatJournalResponse(entry),
    });
  } catch (error) {
    console.error('Create journal entry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create journal entry.',
    });
  }
};

/**
 * PUT /api/journal/:id
 * Updates a journal entry owned by the authenticated user.
 */
export const updateJournalEntry = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid journal entry ID.',
      });
    }

    const entry = await Journal.findOne({ _id: id, user: req.user._id });
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.',
      });
    }

    const { date, title, mood, content, gratitude } = req.body;

    if (date !== undefined) entry.date = date;
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Reflection title cannot be empty.',
        });
      }
      entry.title = title.trim();
    }
    if (mood !== undefined) entry.mood = mood;
    if (content !== undefined) {
      if (!content.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Journal content cannot be empty.',
        });
      }
      entry.content = content.trim();
    }
    if (gratitude !== undefined) entry.gratitude = gratitude.trim();

    await entry.save();

    return res.status(200).json({
      success: true,
      message: 'Journal entry updated successfully.',
      entry: formatJournalResponse(entry),
    });
  } catch (error) {
    console.error('Update journal entry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update journal entry.',
    });
  }
};

/**
 * DELETE /api/journal/:id
 * Deletes a journal entry owned by the authenticated user.
 */
export const deleteJournalEntry = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid journal entry ID.',
      });
    }

    const deleted = await Journal.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Journal entry deleted successfully.',
      deletedId: id,
    });
  } catch (error) {
    console.error('Delete journal entry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete journal entry.',
    });
  }
};
