import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Company type definitions
export type CompanySize = 'スタートアップ' | '中小企業' | '大企業' | 'その他';
export type CompanyStatus = '興味あり' | '応募予定' | '応募済み' | '面接予定' | '最終面接' | '内定' | '不合格' | '辞退';

export interface CompanyAttributes {
  id: string;
  user_id: string;
  name: string;
  industry: string;
  size: CompanySize;
  location: string;
  website: string;
  status: CompanyStatus;
  notes: string;
  application_date?: Date;
  last_contact?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CompanyCreationAttributes extends Optional<CompanyAttributes, 'id' | 'created_at' | 'updated_at' | 'application_date' | 'last_contact' | 'industry' | 'size' | 'location' | 'website' | 'notes'> {}

export interface CompanyUpdateAttributes extends Partial<Omit<CompanyAttributes, 'id' | 'user_id' | 'created_at' | 'updated_at'>> {}

class Company extends Model<CompanyAttributes, CompanyCreationAttributes> implements CompanyAttributes {
  public id!: string;
  public user_id!: string;
  public name!: string;
  public industry!: string;
  public size!: CompanySize;
  public location!: string;
  public website!: string;
  public status!: CompanyStatus;
  public notes!: string;
  public application_date?: Date;
  public last_contact?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public updateStatus(newStatus: CompanyStatus): void {
    this.status = newStatus;
    this.last_contact = new Date();
    
    // Auto-set application date when status changes to applied
    if (newStatus === '応募済み' && !this.application_date) {
      this.application_date = new Date();
    }
  }

  public addNote(note: string): void {
    if (this.notes) {
      this.notes += `\n\n[${new Date().toLocaleDateString()}] ${note}`;
    } else {
      this.notes = `[${new Date().toLocaleDateString()}] ${note}`;
    }
    this.last_contact = new Date();
  }

  public getDaysSinceLastContact(): number | null {
    if (!this.last_contact) return null;
    const today = new Date();
    const lastContact = new Date(this.last_contact);
    const diffTime = today.getTime() - lastContact.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  public isApplicationActive(): boolean {
    return ['応募予定', '応募済み', '面接予定', '最終面接'].includes(this.status);
  }

  public getStatusColor(): string {
    const colorMap: Record<CompanyStatus, string> = {
      '興味あり': '#6b7280',      // gray
      '応募予定': '#3b82f6',      // blue
      '応募済み': '#f59e0b',      // amber
      '面接予定': '#8b5cf6',      // violet
      '最終面接': '#dc2626',      // red
      '内定': '#10b981',          // emerald
      '不合格': '#6b7280',        // gray
      '辞退': '#6b7280'           // gray
    };
    return colorMap[this.status] || '#6b7280';
  }

  public static getValidSizes(): CompanySize[] {
    return ['スタートアップ', '中小企業', '大企業', 'その他'];
  }

  public static getValidStatuses(): CompanyStatus[] {
    return ['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'];
  }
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
      validate: {
        notEmpty: true,
        len: [1, 100],
      },
    },
    industry: {
      type: DataTypes.STRING(50),
      defaultValue: '',
      validate: {
        len: [0, 50],
      },
    },
    size: {
      type: DataTypes.ENUM(...Company.getValidSizes()),
      defaultValue: 'その他',
    },
    location: {
      type: DataTypes.STRING(100),
      defaultValue: '',
      validate: {
        len: [0, 100],
      },
    },
    website: {
      type: DataTypes.STRING(255),
      defaultValue: '',
      validate: {
        len: [0, 255],
        isUrl: {
          msg: 'Website must be a valid URL',
        },
      },
    },
    status: {
      type: DataTypes.ENUM(...Company.getValidStatuses()),
      allowNull: false,
      defaultValue: '興味あり',
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: '',
      validate: {
        len: [0, 5000],
      },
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
    paranoid: false,
    timestamps: true,
    indexes: [
      {
        fields: ['user_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['industry'],
      },
      {
        fields: ['application_date'],
      },
    ],
  }
);

export default Company;
