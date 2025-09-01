"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
class User extends sequelize_1.Model {
    // Helper methods
    getAvatarData() {
        try {
            return JSON.parse(this.avatar_data);
        }
        catch {
            return {
                hairStyle: 'default',
                outfit: 'default',
                accessory: 'none',
            };
        }
    }
    setAvatarData(avatarData) {
        this.avatar_data = JSON.stringify(avatarData);
    }
    addExperience(exp) {
        this.exp += exp;
        let leveledUp = false;
        let newLevel = this.level;
        while (this.exp >= this.max_exp) {
            this.exp -= this.max_exp;
            newLevel++;
            leveledUp = true;
            this.max_exp = Math.floor(100 * Math.pow(1.2, newLevel - 1));
        }
        this.level = newLevel;
        return { leveledUp, newLevel };
    }
    toSafeJSON() {
        const { password_hash, ...safeData } = this.toJSON();
        return safeData;
    }
}
User.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            len: [1, 50],
            notEmpty: true,
        },
    },
    email: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
            notEmpty: true,
        },
    },
    password_hash: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true,
            len: [6, 255],
        },
    },
    level: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 100,
        },
    },
    exp: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: 0,
        },
    },
    max_exp: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 100,
        validate: {
            min: 1,
        },
    },
    avatar_data: {
        type: sequelize_1.DataTypes.TEXT,
        defaultValue: JSON.stringify({
            hairStyle: 'default',
            outfit: 'default',
            accessory: 'none',
        }),
        validate: {
            isValidJSON(value) {
                try {
                    JSON.parse(value);
                }
                catch {
                    throw new Error('Avatar data must be valid JSON');
                }
            },
        },
    },
    active_title: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
        validate: {
            len: [0, 100],
        },
    },
}, {
    sequelize: database_1.default,
    tableName: 'users',
    modelName: 'User',
    paranoid: false,
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['name'],
        },
        {
            unique: true,
            fields: ['email'],
        },
    ],
});
exports.default = User;
//# sourceMappingURL=User.js.map