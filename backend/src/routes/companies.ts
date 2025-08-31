import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import Company from '../models/Company';

const router = express.Router();

// Get all companies for the authenticated user
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const companies = await Company.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
    });

    res.json({
      companies: companies.map(company => ({
        id: company.id,
        name: company.name,
        industry: company.industry,
        size: company.size,
        location: company.location,
        website: company.website,
        status: company.status,
        notes: company.notes,
        applicationDate: company.application_date,
        lastContact: company.last_contact,
        createdAt: company.created_at,
      })),
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      error: 'Failed to fetch companies',
    });
  }
});

// Create a new company
router.post('/', [
  authenticateToken,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Company name must be between 1 and 100 characters'),
  body('industry').optional().trim().isLength({ max: 50 }).withMessage('Industry must be less than 50 characters'),
  body('size').optional().isIn(['スタートアップ', '中小企業', '大企業', 'その他']).withMessage('Invalid company size'),
  body('location').optional().trim().isLength({ max: 100 }).withMessage('Location must be less than 100 characters'),
  body('website').optional().isURL().withMessage('Website must be a valid URL'),
  body('status').isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退']).withMessage('Invalid status'),
  body('notes').optional().trim().isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters'),
  body('applicationDate').optional().isISO8601().withMessage('Application date must be a valid date'),
  body('lastContact').optional().isISO8601().withMessage('Last contact date must be a valid date'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array(),
      });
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

    const company = await Company.create({
      user_id: req.user.id,
      name,
      industry: industry || '',
      size: size || 'その他',
      location: location || '',
      website: website || '',
      status,
      notes: notes || '',
      application_date: applicationDate ? new Date(applicationDate) : null,
      last_contact: lastContact ? new Date(lastContact) : null,
    });

    res.status(201).json({
      message: 'Company created successfully',
      company: {
        id: company.id,
        name: company.name,
        industry: company.industry,
        size: company.size,
        location: company.location,
        website: company.website,
        status: company.status,
        notes: company.notes,
        applicationDate: company.application_date,
        lastContact: company.last_contact,
        createdAt: company.created_at,
      },
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({
      error: 'Failed to create company',
    });
  }
});

// Update a company
router.put('/:id', [
  authenticateToken,
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Company name must be between 1 and 100 characters'),
  body('industry').optional().trim().isLength({ max: 50 }).withMessage('Industry must be less than 50 characters'),
  body('size').optional().isIn(['スタートアップ', '中小企業', '大企業', 'その他']).withMessage('Invalid company size'),
  body('location').optional().trim().isLength({ max: 100 }).withMessage('Location must be less than 100 characters'),
  body('website').optional().isURL().withMessage('Website must be a valid URL'),
  body('status').isIn(['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退']).withMessage('Invalid status'),
  body('notes').optional().trim().isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters'),
  body('applicationDate').optional().isISO8601().withMessage('Application date must be a valid date'),
  body('lastContact').optional().isISO8601().withMessage('Last contact date must be a valid date'),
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

    const company = await Company.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!company) {
      return res.status(404).json({
        error: 'Company not found',
      });
    }

    await company.update({
      name,
      industry: industry || '',
      size: size || 'その他',
      location: location || '',
      website: website || '',
      status,
      notes: notes || '',
      application_date: applicationDate ? new Date(applicationDate) : null,
      last_contact: lastContact ? new Date(lastContact) : null,
    });

    res.json({
      message: 'Company updated successfully',
      company: {
        id: company.id,
        name: company.name,
        industry: company.industry,
        size: company.size,
        location: company.location,
        website: company.website,
        status: company.status,
        notes: company.notes,
        applicationDate: company.application_date,
        lastContact: company.last_contact,
        createdAt: company.created_at,
      },
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({
      error: 'Failed to update company',
    });
  }
});

// Delete a company
router.delete('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const { id } = req.params;

    const company = await Company.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!company) {
      return res.status(404).json({
        error: 'Company not found',
      });
    }

    await company.destroy();

    res.json({
      message: 'Company deleted successfully',
    });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({
      error: 'Failed to delete company',
    });
  }
});

export default router;
