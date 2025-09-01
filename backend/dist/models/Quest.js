"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class Quest extends sequelize_1.Model {
    // Helper methods
    complete() {
        this.status = '完了';
        this.completed_at = new Date();
    }
    cancel() {
        this.status = 'キャンセル';
    }
    start() {
        if (this.status === '未開始') {
            this.status = '進行中';
        }
    }
    isOverdue() {
        if (!this.deadline)
            return false;
        return new Date() > this.deadline && this.status !== '完了';
    }
    getDaysUntilDeadline() {
        if (!this.deadline)
            return null;
        const today = new Date();
        const deadline = new Date(this.deadline);
        const diffTime = deadline.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    getDifficultyStars() {
        return '★'.repeat(this.difficulty) + '☆'.repeat(5 - this.difficulty);
    }
    static getValidTypes() {
        return ['メイン', 'サブ', 'デイリー'];
    }
    static getValidCategories() {
        return ['書類作成', '企業研究', '面接練習', '説明会', 'その他'];
    }
    static getValidStatuses() {
        return ['未開始', '進行中', '完了', 'キャンセル'];
    }
}
Quest.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    user_id: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
    },
    title: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: true,
            len: [1, 100],
        },
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        defaultValue: '',
        validate: {
            len: [0, 1000],
        },
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Quest.getValidTypes()),
        allowNull: false,
    },
    category: {
        type: sequelize_1.DataTypes.ENUM(...Quest.getValidCategories()),
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Quest.getValidStatuses()),
        defaultValue: '未開始',
    },
    difficulty: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 5,
        },
    },
    exp_reward: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
        validate: {
            min: 0,
            max: 1000,
        },
    },
    deadline: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        validate: {
            isDate: true,
            isFuture(value) {
                if (value && value < new Date()) {
                    throw new Error('Deadline must be in the future');
                }
            },
        },
    },
    completed_at: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    created_at: {
        type: sequelize_1.DataTypes.DATE,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
    updated_at: {
        type: sequelize_1.DataTypes.DATE,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
}, {
    sequelize: database_1.default,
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
});
exports.default = Quest;
//# sourceMappingURL=Quest.js.map