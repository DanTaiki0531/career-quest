import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// Quest type definitions
export type QuestType = 'メイン' | 'サブ' | 'デイリー';
export type QuestCategory = '書類作成' | '企業研究' | '面接練習' | '説明会' | 'その他';
export type QuestStatus = '未開始' | '進行中' | '完了' | 'キャンセル';

export interface QuestAttributes {
  id: string;
  user_id: string;
  title: string;
  description: string;
  type: QuestType;
  category: QuestCategory;
  status: QuestStatus;
  difficulty: number;
  exp_reward: number;
  deadline?: Date;
  completed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface QuestCreationAttributes extends Optional<QuestAttributes, 'id' | 'created_at' | 'updated_at' | 'deadline' | 'completed_at' | 'status'> {}

export interface QuestUpdateAttributes extends Partial<Omit<QuestAttributes, 'id' | 'user_id' | 'created_at' | 'updated_at'>> {}

class Quest extends Model<QuestAttributes, QuestCreationAttributes> implements QuestAttributes {
  public id!: string;
  public user_id!: string;
  public title!: string;
  public description!: string;
  public type!: QuestType;
  public category!: QuestCategory;
  public status!: QuestStatus;
  public difficulty!: number;
  public exp_reward!: number;
  public deadline?: Date;
  public completed_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public complete(): void {
    this.status = '完了';
    this.completed_at = new Date();
  }

  public cancel(): void {
    this.status = 'キャンセル';
  }

  public start(): void {
    if (this.status === '未開始') {
      this.status = '進行中';
    }
  }

  public isOverdue(): boolean {
    if (!this.deadline) return false;
    return new Date() > this.deadline && this.status !== '完了';
  }

  public getDaysUntilDeadline(): number | null {
    if (!this.deadline) return null;
    const today = new Date();
    const deadline = new Date(this.deadline);
    const diffTime = deadline.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  public getDifficultyStars(): string {
    return '★'.repeat(this.difficulty) + '☆'.repeat(5 - this.difficulty);
  }

  public static getValidTypes(): QuestType[] {
    return ['メイン', 'サブ', 'デイリー'];
  }

  public static getValidCategories(): QuestCategory[] {
    return ['書類作成', '企業研究', '面接練習', '説明会', 'その他'];
  }

  public static getValidStatuses(): QuestStatus[] {
    return ['未開始', '進行中', '完了', 'キャンセル'];
  }
}

Quest.init(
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
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 100],
      },
    },
    description: {
      type: DataTypes.TEXT,
      defaultValue: '',
      validate: {
        len: [0, 1000],
      },
    },
    type: {
      type: DataTypes.ENUM(...Quest.getValidTypes()),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(...Quest.getValidCategories()),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Quest.getValidStatuses()),
      defaultValue: '未開始',
    },
    difficulty: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 5,
      },
    },
    exp_reward: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
      validate: {
        min: 0,
        max: 1000,
      },
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: true,
        isFuture(value: Date) {
          if (value && value < new Date()) {
            throw new Error('Deadline must be in the future');
          }
        },
      },
    },
    completed_at: {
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
    tableName: 'quests',
    modelName: 'Quest',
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
        fields: ['type'],
      },
      {
        fields: ['deadline'],
      },
    ],
  }
);

export default Quest;
