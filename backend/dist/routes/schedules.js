"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Simple in-memory storage for schedules
// In a real app, this would be a database table
let schedules = [];
let nextId = 1;
// Get all schedules for the authenticated user
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const userSchedules = schedules.filter(schedule => schedule.userId === req.user.id);
        res.json({
            schedules: userSchedules.map(schedule => ({
                id: schedule.id,
                title: schedule.title,
                description: schedule.description,
                type: schedule.type,
                datetime: schedule.datetime,
                location: schedule.location,
                companyId: schedule.companyId,
                companyName: schedule.companyName,
                createdAt: schedule.createdAt,
            })),
        });
    }
    catch (error) {
        console.error('Get schedules error:', error);
        res.status(500).json({
            error: 'Failed to fetch schedules',
        });
    }
});
// Create a new schedule
router.post('/', [
    auth_1.authenticateToken,
    (0, express_validator_1.body)('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
    (0, express_validator_1.body)('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
    (0, express_validator_1.body)('type').isIn(['説明会', '面接', 'インターン', 'その他']).withMessage('Invalid schedule type'),
    (0, express_validator_1.body)('datetime').isISO8601().withMessage('Datetime must be a valid date'),
    (0, express_validator_1.body)('location').optional().trim().isLength({ max: 200 }).withMessage('Location must be less than 200 characters'),
    (0, express_validator_1.body)('companyId').optional().isInt().withMessage('Company ID must be an integer'),
    (0, express_validator_1.body)('companyName').optional().trim().isLength({ max: 100 }).withMessage('Company name must be less than 100 characters'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: 'Validation failed',
                details: errors.array(),
            });
        }
        const { title, description, type, datetime, location, companyId, companyName, } = req.body;
        const schedule = {
            id: nextId++,
            userId: req.user.id,
            title,
            description: description || '',
            type,
            datetime: new Date(datetime),
            location: location || '',
            companyId: companyId || null,
            companyName: companyName || '',
            createdAt: new Date(),
        };
        schedules.push(schedule);
        res.status(201).json({
            message: 'Schedule created successfully',
            schedule: {
                id: schedule.id,
                title: schedule.title,
                description: schedule.description,
                type: schedule.type,
                datetime: schedule.datetime,
                location: schedule.location,
                companyId: schedule.companyId,
                companyName: schedule.companyName,
                createdAt: schedule.createdAt,
            },
        });
    }
    catch (error) {
        console.error('Create schedule error:', error);
        res.status(500).json({
            error: 'Failed to create schedule',
        });
    }
});
// Update a schedule
router.put('/:id', [
    auth_1.authenticateToken,
    (0, express_validator_1.body)('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title must be between 1 and 100 characters'),
    (0, express_validator_1.body)('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
    (0, express_validator_1.body)('type').isIn(['説明会', '面接', 'インターン', 'その他']).withMessage('Invalid schedule type'),
    (0, express_validator_1.body)('datetime').isISO8601().withMessage('Datetime must be a valid date'),
    (0, express_validator_1.body)('location').optional().trim().isLength({ max: 200 }).withMessage('Location must be less than 200 characters'),
    (0, express_validator_1.body)('companyId').optional().isInt().withMessage('Company ID must be an integer'),
    (0, express_validator_1.body)('companyName').optional().trim().isLength({ max: 100 }).withMessage('Company name must be less than 100 characters'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: 'Validation failed',
                details: errors.array(),
            });
        }
        const { id } = req.params;
        const { title, description, type, datetime, location, companyId, companyName, } = req.body;
        const scheduleIndex = schedules.findIndex(s => s.id === parseInt(id) && s.userId === req.user.id);
        if (scheduleIndex === -1) {
            return res.status(404).json({
                error: 'Schedule not found',
            });
        }
        schedules[scheduleIndex] = {
            ...schedules[scheduleIndex],
            title,
            description: description || '',
            type,
            datetime: new Date(datetime),
            location: location || '',
            companyId: companyId || null,
            companyName: companyName || '',
        };
        const schedule = schedules[scheduleIndex];
        res.json({
            message: 'Schedule updated successfully',
            schedule: {
                id: schedule.id,
                title: schedule.title,
                description: schedule.description,
                type: schedule.type,
                datetime: schedule.datetime,
                location: schedule.location,
                companyId: schedule.companyId,
                companyName: schedule.companyName,
                createdAt: schedule.createdAt,
            },
        });
    }
    catch (error) {
        console.error('Update schedule error:', error);
        res.status(500).json({
            error: 'Failed to update schedule',
        });
    }
});
// Delete a schedule
router.delete('/:id', auth_1.authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const scheduleIndex = schedules.findIndex(s => s.id === parseInt(id) && s.userId === req.user.id);
        if (scheduleIndex === -1) {
            return res.status(404).json({
                error: 'Schedule not found',
            });
        }
        schedules.splice(scheduleIndex, 1);
        res.json({
            message: 'Schedule deleted successfully',
        });
    }
    catch (error) {
        console.error('Delete schedule error:', error);
        res.status(500).json({
            error: 'Failed to delete schedule',
        });
    }
});
exports.default = router;
//# sourceMappingURL=schedules.js.map