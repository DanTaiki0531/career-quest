"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class Company extends sequelize_1.Model {
    // Helper methods
    updateStatus(newStatus) {
        this.status = newStatus;
        this.last_contact = new Date();
        // Auto-set application date when status changes to applied
        if (newStatus === '応募済み' && !this.application_date) {
            this.application_date = new Date();
        }
    }
    addNote(note) {
        if (this.notes) {
            this.notes += `\n\n[${new Date().toLocaleDateString()}] ${note}`;
        }
        else {
            this.notes = `[${new Date().toLocaleDateString()}] ${note}`;
        }
        this.last_contact = new Date();
    }
    getDaysSinceLastContact() {
        if (!this.last_contact)
            return null;
        const today = new Date();
        const lastContact = new Date(this.last_contact);
        const diffTime = today.getTime() - lastContact.getTime();
        return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    }
    isApplicationActive() {
        return ['応募予定', '応募済み', '面接予定', '最終面接'].includes(this.status);
    }
    getStatusColor() {
        const colorMap = {
            '興味あり': '#6b7280', // gray
            '応募予定': '#3b82f6', // blue
            '応募済み': '#f59e0b', // amber
            '面接予定': '#8b5cf6', // violet
            '最終面接': '#dc2626', // red
            '内定': '#10b981', // emerald
            '不合格': '#6b7280', // gray
            '辞退': '#6b7280' // gray
        };
        return colorMap[this.status] || '#6b7280';
    }
    static getValidSizes() {
        return ['スタートアップ', '中小企業', '大企業', 'その他'];
    }
    static getValidStatuses() {
        return ['興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退'];
    }
}
Company.init({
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
    name: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: true,
            len: [1, 100],
        },
    },
    industry: {
        type: sequelize_1.DataTypes.STRING(50),
        defaultValue: '',
        validate: {
            len: [0, 50],
        },
    },
    size: {
        type: sequelize_1.DataTypes.ENUM(...Company.getValidSizes()),
        defaultValue: 'その他',
    },
    location: {
        type: sequelize_1.DataTypes.STRING(100),
        defaultValue: '',
        validate: {
            len: [0, 100],
        },
    },
    website: {
        type: sequelize_1.DataTypes.STRING(255),
        defaultValue: '',
        validate: {
            len: [0, 255],
            isUrl: {
                msg: 'Website must be a valid URL',
            },
        },
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Company.getValidStatuses()),
        allowNull: false,
        defaultValue: '興味あり',
    },
    notes: {
        type: sequelize_1.DataTypes.TEXT,
        defaultValue: '',
        validate: {
            len: [0, 5000],
        },
    },
    application_date: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    last_contact: {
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
});
exports.default = Company;
//# sourceMappingURL=Company.js.map