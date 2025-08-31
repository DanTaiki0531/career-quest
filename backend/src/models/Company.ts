import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface CompanyAttributes {
  id: string;
  user_id: string;
  name: string;
  industry: string;
  size: 'スタートアップ' | '中小企業' | '大企業' | 'その他';
  location: string;
  website: string;
  status: '興味あり' | '応募予定' | '応募済み' | '面接予定' | '最終面接' | '内定' | '不合格' | '辞退';
  notes: string;
  application_date?: Date;
  last_contact?: Date;
  created_at: Date;
  updated_at: Date;
}

interface CompanyCreationAttributes extends Optional<CompanyAttributes, 'id' | 'created_at' | 'updated_at' | 'application_date' | 'last_contact'> {}

class Company extends Model<CompanyAttributes, CompanyCreationAttributes> implements CompanyAttributes {
  public id!: string;
  public user_id!: string;
  public name!: string;
  public industry!: string;
  public size!: 'スタートアップ' | '中小企業' | '大企業' | 'その他';
  public location!: string;
  public website!: string;
  public status!: '興味あり' | '応募予定' | '応募済み' | '面接予定' | '最終面接' | '内定' | '不合格' | '辞退';
  public notes!: string;
  public application_date?: Date;
  public last_contact?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Company.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    industry: {
      type: DataTypes.STRING(50),
      defaultValue: '',
    },
    size: {
      type: DataTypes.ENUM('スタートアップ', '中小企業', '大企業', 'その他'),
      defaultValue: 'その他',
    },
    location: {
      type: DataTypes.STRING(100),
      defaultValue: '',
    },
    website: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    status: {
      type: DataTypes.ENUM('興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    application_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    last_contact: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'companies',
    modelName: 'Company',
  }
);

export default Company;
