import { Model, Optional } from 'sequelize';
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
export interface CompanyCreationAttributes extends Optional<CompanyAttributes, 'id' | 'created_at' | 'updated_at' | 'application_date' | 'last_contact' | 'industry' | 'size' | 'location' | 'website' | 'notes'> {
}
export interface CompanyUpdateAttributes extends Partial<Omit<CompanyAttributes, 'id' | 'user_id' | 'created_at' | 'updated_at'>> {
}
declare class Company extends Model<CompanyAttributes, CompanyCreationAttributes> implements CompanyAttributes {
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
    readonly created_at: Date;
    readonly updated_at: Date;
    updateStatus(newStatus: CompanyStatus): void;
    addNote(note: string): void;
    getDaysSinceLastContact(): number | null;
    isApplicationActive(): boolean;
    getStatusColor(): string;
    static getValidSizes(): CompanySize[];
    static getValidStatuses(): CompanyStatus[];
}
export default Company;
//# sourceMappingURL=Company.d.ts.map