import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// User interface definitions
export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  level: number;
  exp: number;
  max_exp: number;
  avatar_data: string;
  active_title?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'level' | 'exp' | 'max_exp' | 'avatar_data' | 'active_title' | 'created_at' | 'updated_at'> {}

export interface UserUpdateAttributes extends Partial<Omit<UserAttributes, 'id' | 'created_at' | 'updated_at'>> {}

// Avatar data type definition
export interface AvatarData {
  hairStyle: string;
  outfit: string;
  accessory: string;
}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public name!: string;
  public email!: string;
  public password_hash!: string;
  public level!: number;
  public exp!: number;
  public max_exp!: number;
  public avatar_data!: string;
  public active_title?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public getAvatarData(): AvatarData {
    try {
      return JSON.parse(this.avatar_data) as AvatarData;
    } catch {
      return {
        hairStyle: 'default',
        outfit: 'default',
        accessory: 'none',
      };
    }
  }

  public setAvatarData(avatarData: AvatarData): void {
    this.avatar_data = JSON.stringify(avatarData);
  }

  public addExperience(exp: number): { leveledUp: boolean; newLevel: number } {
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

  public toSafeJSON(): Omit<UserAttributes, 'password_hash'> {
    const { password_hash, ...safeData } = this.toJSON() as UserAttributes;
    return safeData;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        len: [1, 50],
        notEmpty: true,
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [6, 255],
      },
    },
    level: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 100,
      },
    },
    exp: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    max_exp: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
      validate: {
        min: 1,
      },
    },
    avatar_data: {
      type: DataTypes.TEXT,
      defaultValue: JSON.stringify({
        hairStyle: 'default',
        outfit: 'default',
        accessory: 'none',
      }),
      validate: {
        isValidJSON(value: string) {
          try {
            JSON.parse(value);
          } catch {
            throw new Error('Avatar data must be valid JSON');
          }
        },
      },
    },
    active_title: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 100],
      },
    },
  },
  {
    sequelize,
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
  }
);

export default User;
