import express, { NextFunction, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthenticatedRequest, authenticateToken } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import Company, { CompanyCreationAttributes, CompanySize, CompanyStatus } from '../models/Company';

const router = express.Router();

// Company response interface
interface CompanyResponse {
  id: string;
  name: string;
  industry: string;
  size: CompanySize;
  location: string;
  website: string;
  status: CompanyStatus;
  notes: string;
  applicationDate?: Date;
  lastContact?: Date;
  createdAt: Date;
}

// Helper function to format company response
const formatCompanyResponse = (company: Company): CompanyResponse => {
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
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Company name must be between 1 and 100 characters'),
  body('industry')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Industry must be less than 50 characters'),
  body('size')
    .optional()
    .isIn(['スタートアップ', '中小企業', '大企業', 'その他'] as CompanySize[])
    .withMessage('Invalid company size'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location must be less than 100 characters'),
  body('website')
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
  body('status')
    .isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'] as CompanyStatus[])
    .withMessage('Invalid status'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters'),
  body('applicationDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('lastContact')
    .optional()
    .isISO8601()
    .withMessage('Last contact date must be a valid date'),
];

// Get all companies for the authenticated user
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const companies = await Company.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        companies: companies.map(formatCompanyResponse),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create a new company
router.post('/', [authenticateToken, ...companyValidationRules], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    }

    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const {
      name,
      industry,
      size,
      location,
      website,
      status,
      notes,
      applicationDate,
      lastContact,
    } = req.body;

    const companyData: CompanyCreationAttributes = {
      user_id: req.user.id,
      name: name.trim(),
      industry: industry?.trim() || '',
      size: (size as CompanySize) || 'その他',
      location: location?.trim() || '',
      website: website?.trim() || '',
      status: status as CompanyStatus,
      notes: notes?.trim() || '',
      application_date: applicationDate ? new Date(applicationDate) : undefined,
      last_contact: lastContact ? new Date(lastContact) : undefined,
    };

    const company = await Company.create(companyData);

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: {
        company: formatCompanyResponse(company),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update a company
router.put('/:id', [authenticateToken, ...companyValidationRules], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    }

    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { id } = req.params;
    const {
      name,
      industry,
      size,
      location,
      website,
      status,
      notes,
      applicationDate,
      lastContact,
    } = req.body;

    if (!id || typeof id !== 'string') {
      throw new AppError('Invalid company ID', 400, 'INVALID_ID');
    }

    const company = await Company.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!company) {
      throw new AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
    }

    await company.update({
      name: name.trim(),
      industry: industry?.trim() || '',
      size: (size as CompanySize) || 'その他',
      location: location?.trim() || '',
      website: website?.trim() || '',
      status: status as CompanyStatus,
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
  } catch (error) {
    next(error);
  }
});

// Update company status only
router.patch('/:id/status', [
  authenticateToken,
  body('status')
    .isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'] as CompanyStatus[])
    .withMessage('Invalid status'),
], async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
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
      throw new AppError('Invalid company ID', 400, 'INVALID_ID');
    }

    const company = await Company.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!company) {
      throw new AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
    }

    await company.update({
      status: status as CompanyStatus,
      last_contact: new Date(), // Update last contact when status changes
    });

    res.json({
      success: true,
      message: 'Company status updated successfully',
      data: {
        company: formatCompanyResponse(company),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete a company
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const { id } = req.params;

    if (!id || typeof id !== 'string') {
      throw new AppError('Invalid company ID', 400, 'INVALID_ID');
    }

    const company = await Company.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!company) {
      throw new AppError('Company not found', 404, 'COMPANY_NOT_FOUND');
    }

    await company.destroy();

    res.json({
      success: true,
      message: 'Company deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Get company statistics for the user
router.get('/stats', authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401, 'UNAUTHORIZED');
    }

    const companies = await Company.findAll({
      where: { user_id: req.user.id },
    });

    const stats = {
      total: companies.length,
      byStatus: companies.reduce((acc, company) => {
        acc[company.status] = (acc[company.status] || 0) + 1;
        return acc;
      }, {} as Record<CompanyStatus, number>),
      bySize: companies.reduce((acc, company) => {
        acc[company.size] = (acc[company.size] || 0) + 1;
        return acc;
      }, {} as Record<CompanySize, number>),
    };

    res.json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
