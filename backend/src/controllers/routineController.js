import mongoose from 'mongoose';
import Routine from '../models/Routine.js';

function formatRoutineResponse(doc) {
  const obj = doc.toObject();
  return {
    id: obj._id.toString(),
    title: obj.title,
    description: obj.description || '',
    category: obj.category || 'Health',
    targetTime: obj.targetTime,
    frequency: obj.frequency,
    weekdays: obj.weekdays || [],
    reminderTime: obj.reminderTime || '',
    status: obj.status || 'PENDING',
    records: obj.records instanceof Map ? Object.fromEntries(obj.records) : obj.records || {},
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString().slice(0, 10) : '',
  };
}

/**
 * GET /api/routines
 * Returns all routines belonging to the authenticated user.
 */
export const getRoutines = async (req, res) => {
  try {
    const routines = await Routine.find({ user: req.user._id }).sort({ targetTime: 1, createdAt: 1 });
    return res.status(200).json({
      success: true,
      routines: routines.map(formatRoutineResponse),
    });
  } catch (error) {
    console.error('Get routines error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load routines.',
    });
  }
};

/**
 * POST /api/routines
 * Creates a new routine owned by the authenticated user.
 */
export const createRoutine = async (req, res) => {
  try {
    const { title, description, category, targetTime, frequency, weekdays, reminderTime } = req.body;

    if (!title || !title.trim() || !targetTime) {
      return res.status(400).json({
        success: false,
        message: 'Routine title and target time are required.',
      });
    }

    const freq = frequency === 'WEEKDAYS' ? 'WEEKDAYS' : 'DAILY';
    const validWeekdays =
      freq === 'DAILY'
        ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
        : Array.isArray(weekdays)
          ? weekdays
          : [];

    if (freq === 'WEEKDAYS' && validWeekdays.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one weekday.',
      });
    }

    const routine = await Routine.create({
      user: req.user._id,
      title: title.trim(),
      description: (description || '').trim(),
      category: category || 'Health',
      targetTime,
      frequency: freq,
      weekdays: validWeekdays,
      reminderTime: reminderTime || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Routine created successfully.',
      routine: formatRoutineResponse(routine),
    });
  } catch (error) {
    console.error('Create routine error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create routine.',
    });
  }
};

/**
 * PUT /api/routines/:id
 * Updates routine details and/or daily completion status for the authenticated user.
 */
export const updateRoutine = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid routine ID.',
      });
    }

    const routine = await Routine.findOne({ _id: id, user: req.user._id });
    if (!routine) {
      return res.status(404).json({
        success: false,
        message: 'Routine not found.',
      });
    }

    const {
      title,
      description,
      category,
      targetTime,
      frequency,
      weekdays,
      reminderTime,
      status,
      dateKey,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Routine title cannot be empty.',
        });
      }
      routine.title = title.trim();
    }
    if (description !== undefined) routine.description = description.trim();
    if (category !== undefined) routine.category = category;
    if (targetTime !== undefined) routine.targetTime = targetTime;
    if (frequency !== undefined) routine.frequency = frequency;
    if (weekdays !== undefined) routine.weekdays = weekdays;
    if (reminderTime !== undefined) routine.reminderTime = reminderTime;

    if (status !== undefined) {
      if (!['PENDING', 'COMPLETED', 'MISSED'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid completion status.',
        });
      }
      routine.status = status;
      if (dateKey) {
        routine.records.set(dateKey, status);
      }
    }

    await routine.save();

    return res.status(200).json({
      success: true,
      message: 'Routine updated successfully.',
      routine: formatRoutineResponse(routine),
    });
  } catch (error) {
    console.error('Update routine error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update routine.',
    });
  }
};

/**
 * DELETE /api/routines/:id
 * Deletes a routine owned by the authenticated user.
 */
export const deleteRoutine = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid routine ID.',
      });
    }

    const deleted = await Routine.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Routine not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Routine deleted successfully.',
      deletedId: id,
    });
  } catch (error) {
    console.error('Delete routine error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete routine.',
    });
  }
};
