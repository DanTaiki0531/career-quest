import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestAttributes {
  id: string;
  user_id: string;
  title: string;
  description: string;
  type: 'メイン' | 'サブ' | 'デイリー';
  category: '書類作成' | '企業研究' | '面接練習' | '説明会' | 'その他';
  status: '未開始' | '進行中' | '完了' | 'キャンセル';
  difficulty: number;
  exp_reward: number;
  deadline?: Date;
  completed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

interface QuestCreationAttributes extends Optional<QuestAttributes, 'id' | 'created_at' | 'updated_at' | 'deadline' | 'completed_at'> {}

class Quest extends Model<QuestAttributes, QuestCreationAttributes> implements QuestAttributes {
  public id!: string;
  public user_id!: string;
  public title!: string;
  public description!: string;
  public type!: 'メイン' | 'サブ' | 'デイリー';
  public category!: '書類作成' | '企業研究' | '面接練習' | '説明会' | 'その他';
  public status!: '未開始' | '進行中' | '完了' | 'キャンセル';
  public difficulty!: number;
  public exp_reward!: number;
  public deadline?: Date;
  public completed_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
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
    },
    description: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    type: {
      type: DataTypes.ENUM('メイン', 'サブ', 'デイリー'),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('書類作成', '企業研究', '面接練習', '説明会', 'その他'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('未開始', '進行中', '完了', 'キャンセル'),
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
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: true,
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
  }
);

export default Quest;
