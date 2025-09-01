import { Sequelize } from 'sequelize';

let sequelize: Sequelize;
let modelsInitialized = false;

// Lazy initialization of models
export const initializeModels = async () => {
  if (modelsInitialized) return;

  try {
    // Import sequelize instance after it's been created
    const { sequelize: seq } = await import('../config/database');
    sequelize = seq;

    // Import and initialize all models
    const { default: User } = await import('./User');
    const { default: Quest } = await import('./Quest');
    const { default: Company } = await import('./Company');

    // Set up associations (if needed)
    // Add associations here when other models are created

    modelsInitialized = true;
    console.log('✅ All models initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing models:', error);
    throw error;
  }
};

export const getSequelize = () => {
  if (!sequelize) {
    throw new Error('Sequelize not initialized. Call initializeModels() first.');
  }
  return sequelize;
};

export { default as Company } from './Company';
export { default as Quest } from './Quest';
export { default as User } from './User';

