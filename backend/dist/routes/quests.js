"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const Quest_1 = __importDefault(require("../models/Quest"));
const User_1 = __importDefault(require("../models/User"));
const router = express_1.default.Router();
// Helper function to format quest response
const formatQuestResponse = (quest) => {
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
    (0, express_validator_1.body)('title')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Title must be between 1 and 100 characters'),
    (0, express_validator_1.body)('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description must be less than 500 characters'),
    (0, express_validator_1.body)('type')
        .isIn(['メイン', 'サブ', 'デイリー'])
        .withMessage('Type must be メイン, サブ, or デイリー'),
    (0, express_validator_1.body)('category')
        .isIn(['書類作成', '企業研究', '面接練習', '説明会', 'その他'])
        .withMessage('Invalid category'),
    (0, express_validator_1.body)('difficulty')
        .isInt({ min: 1, max: 5 })
        .withMessage('Difficulty must be between 1 and 5'),
    (0, express_validator_1.body)('expReward')
        .isInt({ min: 1, max: 1000 })
        .withMessage('EXP reward must be between 1 and 1000'),
    (0, express_validator_1.body)('deadline')
        .optional()
        .isISO8601()
        .withMessage('Deadline must be a valid date'),
];
const statusValidationRules = [
    (0, express_validator_1.body)('status')
        .isIn(['未開始', '進行中', '完了', 'キャンセル'])
        .withMessage('Invalid status'),
];
// Get all quests for the authenticated user
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const quests = await Quest_1.default.findAll({
            where: { user_id: req.user.id },
            order: [['created_at', 'DESC']],
        });
        res.json({
            success: true,
            data: {
                quests: quests.map(formatQuestResponse),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Create a new quest
router.post('/', [auth_1.authenticateToken, ...questValidationRules], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { title, description, type, category, difficulty, expReward, deadline } = req.body;
        const questData = {
            user_id: req.user.id,
            title: title.trim(),
            description: description?.trim() || '',
            type: type,
            category: category,
            difficulty: parseInt(difficulty),
            exp_reward: parseInt(expReward),
            deadline: deadline ? new Date(deadline) : undefined,
            status: '未開始',
        };
        const quest = await Quest_1.default.create(questData);
        res.status(201).json({
            success: true,
            message: 'Quest created successfully',
            data: {
                quest: formatQuestResponse(quest),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Update quest status
router.patch('/:id/status', [auth_1.authenticateToken, ...statusValidationRules], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { id } = req.params;
        const { status } = req.body;
        if (!id || typeof id !== 'string') {
            throw new errorHandler_1.AppError('Invalid quest ID', 400, 'INVALID_ID');
        }
        const quest = await Quest_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!quest) {
            throw new errorHandler_1.AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
        }
        const previousStatus = quest.status;
        const newStatus = status;
        // Update quest status and completion time
        const updateData = { status: newStatus };
        if (newStatus === '完了' && previousStatus !== '完了') {
            updateData.completed_at = new Date();
            // Award EXP to user
            const user = await User_1.default.findByPk(req.user.id);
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
        }
        else if (newStatus !== '完了') {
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
    }
    catch (error) {
        next(error);
    }
});
// Update a quest
router.put('/:id', [auth_1.authenticateToken, ...questValidationRules], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { id } = req.params;
        const { title, description, type, category, difficulty, expReward, deadline } = req.body;
        if (!id || typeof id !== 'string') {
            throw new errorHandler_1.AppError('Invalid quest ID', 400, 'INVALID_ID');
        }
        const quest = await Quest_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!quest) {
            throw new errorHandler_1.AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
        }
        await quest.update({
            title: title.trim(),
            description: description?.trim() || '',
            type: type,
            category: category,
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
    }
    catch (error) {
        next(error);
    }
});
// Delete a quest
router.delete('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { id } = req.params;
        if (!id || typeof id !== 'string') {
            throw new errorHandler_1.AppError('Invalid quest ID', 400, 'INVALID_ID');
        }
        const quest = await Quest_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!quest) {
            throw new errorHandler_1.AppError('Quest not found', 404, 'QUEST_NOT_FOUND');
        }
        await quest.destroy();
        res.json({
            success: true,
            message: 'Quest deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=quests.js.map