import { Model, Optional } from 'sequelize';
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
export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'level' | 'exp' | 'max_exp' | 'avatar_data' | 'active_title' | 'created_at' | 'updated_at'> {
}
export interface UserUpdateAttributes extends Partial<Omit<UserAttributes, 'id' | 'created_at' | 'updated_at'>> {
}
export interface AvatarData {
    hairStyle: string;
    outfit: string;
    accessory: string;
}
declare class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    level: number;
    exp: number;
    max_exp: number;
    avatar_data: string;
    active_title?: string;
    readonly created_at: Date;
    readonly updated_at: Date;
    getAvatarData(): AvatarData;
    setAvatarData(avatarData: AvatarData): void;
    addExperience(exp: number): {
        leveledUp: boolean;
        newLevel: number;
    };
    toSafeJSON(): Omit<UserAttributes, 'password_hash'>;
}
export default User;
//# sourceMappingURL=User.d.ts.map