import { Model, Optional } from 'sequelize';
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
export interface QuestCreationAttributes extends Optional<QuestAttributes, 'id' | 'created_at' | 'updated_at' | 'deadline' | 'completed_at' | 'status'> {
}
export interface QuestUpdateAttributes extends Partial<Omit<QuestAttributes, 'id' | 'user_id' | 'created_at' | 'updated_at'>> {
}
declare class Quest extends Model<QuestAttributes, QuestCreationAttributes> implements QuestAttributes {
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
    readonly created_at: Date;
    readonly updated_at: Date;
    complete(): void;
    cancel(): void;
    start(): void;
    isOverdue(): boolean;
    getDaysUntilDeadline(): number | null;
    getDifficultyStars(): string;
    static getValidTypes(): QuestType[];
    static getValidCategories(): QuestCategory[];
    static getValidStatuses(): QuestStatus[];
}
export default Quest;
//# sourceMappingURL=Quest.d.ts.map