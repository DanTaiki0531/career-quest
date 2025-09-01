import express, { NextFunction, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, authenticateToken } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import Quest, { QuestCategory, QuestCreationAttributes, QuestStatus, QuestType } from '../models/Quest';
import User from '../models/User';

const router = express.Router();

// Quest response interface
interface QuestResponse {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  category: QuestCategory;
  status: QuestStatus;
  difficulty: number;
  expReward: number;
  deadline?: Date;
  completedAt?: Date;
  createdAt: Date;
}

// Helper function to format quest response
const formatQuestResponse = (quest: Quest): QuestResponse => {
  return {
    id: quest.id,
    title: quest.title,
    description: quest.description,
    type: quest.type,
    category: quest.category,
    status: quest.status,
    difficulty: quest.difficulty,
    expReward: quest.exp_reward,
    deadline: quest.deadline || undefined,
    completedAt: quest.completed_at || undefined,
    createdAt: quest.created_at,
  };
};

// Validation middleware
const questValidationRules = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('type')
    .isIn(['メイン', 'サブ', 'デイリー'] as QuestType[])
    .withMessage('Type must be メイン, サブ, or デイリー'),
  body('category')
    .isIn(['書類作成', '企業研究', '面接練習', '説明会', 'その他'] as QuestCategory[])
    .withMessage('Invalid category'),
  body('difficulty')
    .isInt({ min: 1, max: 5 })
    .withMessage('Difficulty must be between 1 and 5'),
  body('expReward')
    .isInt({ min: 1, max: 1000 })
    .withMessage('EXP reward must be between 1 and 1000'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
];

const statusValidationRules = [
  body('status')
    .isIn(['未開始', '進行中', '完了', 'キャンセル'] as QuestStatus[])
    .withMessage('Invalid status'),
];

// Get all quests for the authenticated user
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const quests = await Quest.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        quests: quests.map(formatQuestResponse),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create a new quest
router.post('/', [authenticateToken, ...questValidationRules], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    }

    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { title, description, type, category, difficulty, expReward, deadline } = req.body;

    const questData: QuestCreationAttributes = {
      user_id: req.user.id,
      title: title.trim(),
      description: description?.trim() || '',
      type: type as QuestType,
      category: category as QuestCategory,
      difficulty: parseInt(difficulty),
      exp_reward: parseInt(expReward),
      deadline: deadline ? new Date(deadline) : undefined,
      status: '未開始',
    };

    const quest = await Quest.create(questData);

    res.status(201).json({
      success: true,
      message: 'Quest created successfully',
      data: {
        quest: formatQuestResponse(quest),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update quest status
router.patch('/:id/status', [authenticateToken, ...statusValidationRules], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    }

    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!id || typeof id !== 'string') {
      throw new AppError('Invalid quest ID', 400, 'INVALID_ID');
    }

    const quest = await Quest.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!quest) {
      throw new AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
    }

    const previousStatus = quest.status;
    const newStatus = status as QuestStatus;

    // Update quest status and completion time
    const updateData: Partial<Quest> = { status: newStatus };

    if (newStatus === '完了' && previousStatus !== '完了') {
      updateData.completed_at = new Date();
      
      // Award EXP to user
      const user = await User.findByPk(req.user.id);
      if (user) {
        const currentExp = user.exp;
        const reward = quest.exp_reward;
        const newExp = currentExp + reward;
        
        // Calculate level progression
        const newLevel = Math.floor(newExp / 100) + 1;
        const maxExp = newLevel * 100;
        
        await user.update({
          exp: newExp,
          level: newLevel,
          max_exp: maxExp,
        });

        // Log level up if applicable
        if (newLevel > user.level) {
          console.log(`User ${user.id} leveled up to level ${newLevel}`);
        }
      }
    } else if (newStatus !== '完了') {
      updateData.completed_at = undefined;
    }

    await quest.update(updateData);

    res.json({
      success: true,
      message: 'Quest status updated successfully',
      data: {
        quest: formatQuestResponse(quest),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update a quest
router.put('/:id', [authenticateToken, ...questValidationRules], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    }

    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { id } = req.params;
    const { title, description, type, category, difficulty, expReward, deadline } = req.body;

    if (!id || typeof id !== 'string') {
      throw new AppError('Invalid quest ID', 400, 'INVALID_ID');
    }

    const quest = await Quest.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!quest) {
      throw new AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
    }

    await quest.update({
      title: title.trim(),
      description: description?.trim() || '',
      type: type as QuestType,
      category: category as QuestCategory,
      difficulty: parseInt(difficulty),
      exp_reward: parseInt(expReward),
      deadline: deadline ? new Date(deadline) : undefined,
    });

    res.json({
      success: true,
      message: 'Quest updated successfully',
      data: {
        quest: formatQuestResponse(quest),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete a quest
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { id } = req.params;

    if (!id || typeof id !== 'string') {
      throw new AppError('Invalid quest ID', 400, 'INVALID_ID');
    }

    const quest = await Quest.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!quest) {
      throw new AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
    }

    await quest.destroy();

    res.json({
      success: true,
      message: 'Quest deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
