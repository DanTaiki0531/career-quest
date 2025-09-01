"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const Company_1 = __importDefault(require("../models/Company"));
const router = express_1.default.Router();
// Helper function to format company response
const formatCompanyResponse = (company) => {
    return {
        id: company.id,
        name: company.name,
        industry: company.industry,
        size: company.size,
        location: company.location,
        website: company.website,
        status: company.status,
        notes: company.notes,
        applicationDate: company.application_date || undefined,
        lastContact: company.last_contact || undefined,
        createdAt: company.created_at,
    };
};
// Validation middleware
const companyValidationRules = [
    (0, express_validator_1.body)('name')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Company name must be between 1 and 100 characters'),
    (0, express_validator_1.body)('industry')
        .optional()
        .trim()
        .isLength({ max: 50 })
        .withMessage('Industry must be less than 50 characters'),
    (0, express_validator_1.body)('size')
        .optional()
        .isIn(['スタートアップ', '中小企業', '大企業', 'その他'])
        .withMessage('Invalid company size'),
    (0, express_validator_1.body)('location')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Location must be less than 100 characters'),
    (0, express_validator_1.body)('website')
        .optional()
        .custom((value) => {
        if (value && value.trim()) {
            // Simple URL validation
            const urlPattern = /^https?:\/\/.+/;
            if (!urlPattern.test(value)) {
                throw new Error('Website must be a valid URL');
            }
        }
        return true;
    }),
    (0, express_validator_1.body)('status')
        .isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'])
        .withMessage('Invalid status'),
    (0, express_validator_1.body)('notes')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Notes must be less than 1000 characters'),
    (0, express_validator_1.body)('applicationDate')
        .optional()
        .isISO8601()
        .withMessage('Application date must be a valid date'),
    (0, express_validator_1.body)('lastContact')
        .optional()
        .isISO8601()
        .withMessage('Last contact date must be a valid date'),
];
// Get all companies for the authenticated user
router.get('/', auth_1.authenticateToken, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const companies = await Company_1.default.findAll({
            where: { user_id: req.user.id },
            order: [['created_at', 'DESC']],
        });
        res.json({
            success: true,
            data: {
                companies: companies.map(formatCompanyResponse),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Create a new company
router.post('/', [auth_1.authenticateToken, ...companyValidationRules], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { name, industry, size, location, website, status, notes, applicationDate, lastContact, } = req.body;
        const companyData = {
            user_id: req.user.id,
            name: name.trim(),
            industry: industry?.trim() || '',
            size: size || 'その他',
            location: location?.trim() || '',
            website: website?.trim() || '',
            status: status,
            notes: notes?.trim() || '',
            application_date: applicationDate ? new Date(applicationDate) : undefined,
            last_contact: lastContact ? new Date(lastContact) : undefined,
        };
        const company = await Company_1.default.create(companyData);
        res.status(201).json({
            success: true,
            message: 'Company created successfully',
            data: {
                company: formatCompanyResponse(company),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Update a company
router.put('/:id', [auth_1.authenticateToken, ...companyValidationRules], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { id } = req.params;
        const { name, industry, size, location, website, status, notes, applicationDate, lastContact, } = req.body;
        if (!id || typeof id !== 'string') {
            throw new errorHandler_1.AppError('Invalid company ID', 400, 'INVALID_ID');
        }
        const company = await Company_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!company) {
            throw new errorHandler_1.AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
        }
        await company.update({
            name: name.trim(),
            industry: industry?.trim() || '',
            size: size || 'その他',
            location: location?.trim() || '',
            website: website?.trim() || '',
            status: status,
            notes: notes?.trim() || '',
            application_date: applicationDate ? new Date(applicationDate) : undefined,
            last_contact: lastContact ? new Date(lastContact) : undefined,
        });
        res.json({
            success: true,
            message: 'Company updated successfully',
            data: {
                company: formatCompanyResponse(company),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Update company status only
router.patch('/:id/status', [
    auth_1.authenticateToken,
    (0, express_validator_1.body)('status')
        .isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'])
        .withMessage('Invalid status'),
], async (req, res, next) => {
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
            throw new errorHandler_1.AppError('Invalid company ID', 400, 'INVALID_ID');
        }
        const company = await Company_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!company) {
            throw new errorHandler_1.AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
        }
        await company.update({
            status: status,
            last_contact: new Date(), // Update last contact when status changes
        });
        res.json({
            success: true,
            message: 'Company status updated successfully',
            data: {
                company: formatCompanyResponse(company),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Delete a company
router.delete('/:id', auth_1.authenticateToken, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const { id } = req.params;
        if (!id || typeof id !== 'string') {
            throw new errorHandler_1.AppError('Invalid company ID', 400, 'INVALID_ID');
        }
        const company = await Company_1.default.findOne({
            where: { id, user_id: req.user.id },
        });
        if (!company) {
            throw new errorHandler_1.AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
        }
        await company.destroy();
        res.json({
            success: true,
            message: 'Company deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
// Get company statistics for the user
router.get('/stats', auth_1.authenticateToken, async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errorHandler_1.AppError('User not authenticated', 401, 'UNAUTHORIZED');
        }
        const companies = await Company_1.default.findAll({
            where: { user_id: req.user.id },
        });
        const stats = {
            total: companies.length,
            byStatus: companies.reduce((acc, company) => {
                acc[company.status] = (acc[company.status] || 0) + 1;
                return acc;
            }, {}),
            bySize: companies.reduce((acc, company) => {
                acc[company.size] = (acc[company.size] || 0) + 1;
                return acc;
            }, {}),
        };
        res.json({
            success: true,
            data: { stats },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=companies.js.map