import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import Quest from '../models/Quest';
import User from '../models/User';

const router = express.Router();

// Get all quests for the authenticated user
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const quests = await Quest.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.json({
      quests: quests.map(quest => ({
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: quest.type,
        category: quest.category,
        status: quest.status,
        difficulty: quest.difficulty,
        expReward: quest.exp_reward,
        deadline: quest.deadline,
        completedAt: quest.completed_at,
        createdAt: quest.created_at,
      })),
    });
  } catch (error) {
    console.error('Get quests error:', error);
    res.status(500).json({
      error: 'Failed to fetch quests',
    });
  }
});

// Create a new quest
router.post('/', [
  authenticateToken,
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  body('type').isIn(['メイン', 'サブ', 'デイリー']).withMessage('Type must be メイン, サブ, or デイリー'),
  body('category').isIn(['書類作成', '企業研究', '面接練習', '説明会', 'その他']).withMessage('Invalid category'),
  body('difficulty').isInt({ min: 1, max: 5 }).withMessage('Difficulty must be between 1 and 5'),
  body('expReward').isInt({ min: 1, max: 1000 }).withMessage('EXP reward must be between 1 and 1000'),
  body('deadline').optional().isISO8601().withMessage('Deadline must be a valid date'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { title, description, type, category, difficulty, expReward, deadline } = req.body;

    const quest = await Quest.create({
      user_id: req.user.id,
      title,
      description: description || '',
      type,
      category,
      difficulty,
      exp_reward: expReward,
      deadline: deadline ? new Date(deadline) : null,
      status: '未開始',
    });

    res.status(201).json({
      message: 'Quest created successfully',
      quest: {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: quest.type,
        category: quest.category,
        status: quest.status,
        difficulty: quest.difficulty,
        expReward: quest.exp_reward,
        deadline: quest.deadline,
        completedAt: quest.completed_at,
        createdAt: quest.created_at,
      },
    });
  } catch (error) {
    console.error('Create quest error:', error);
    res.status(500).json({
      error: 'Failed to create quest',
    });
  }
});

// Update quest status
router.patch('/:id/status', [
  authenticateToken,
  body('status').isIn(['未開始', '進行中', '完了', 'キャンセル']).withMessage('Invalid status'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    const quest = await Quest.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!quest) {
      return res.status(404).json({
        error: 'Quest not found',
      });
    }

    // Update quest status and completion time
    const updateData: any = { status };
    if (status === '完了' && quest.status !== '完了') {
      updateData.completed_at = new Date();
      
      // Award EXP to user
      const user = await User.findByPk(req.user.id);
      if (user) {
        const newExp = user.exp + quest.exp_reward;
        const newLevel = Math.floor(newExp / 100) + 1;
        const maxExp = newLevel * 100;
        
        await user.update({
          exp: newExp,
          level: newLevel,
          max_exp: maxExp,
        });
      }
    } else if (status !== '完了') {
      updateData.completed_at = null;
    }

    await quest.update(updateData);

    res.json({
      message: 'Quest status updated successfully',
      quest: {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: quest.type,
        category: quest.category,
        status: quest.status,
        difficulty: quest.difficulty,
        expReward: quest.exp_reward,
        deadline: quest.deadline,
        completedAt: quest.completed_at,
        createdAt: quest.created_at,
      },
    });
  } catch (error) {
    console.error('Update quest status error:', error);
    res.status(500).json({
      error: 'Failed to update quest status',
    });
  }
});

// Delete a quest
router.delete('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const { id } = req.params;

    const quest = await Quest.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!quest) {
      return res.status(404).json({
        error: 'Quest not found',
      });
    }

    await quest.destroy();

    res.json({
      message: 'Quest deleted successfully',
    });
  } catch (error) {
    console.error('Delete quest error:', error);
    res.status(500).json({
      error: 'Failed to delete quest',
    });
  }
});

export default router;
