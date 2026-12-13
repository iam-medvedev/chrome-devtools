export interface AttributeConfig {
    name: string;
    type: string;
    enum?: string[];
}
export interface RoleConfig {
    name: string;
}
export interface Config {
    attributes: AttributeConfig[];
    roles: RoleConfig[];
}
export declare class ARIAMetadata {
    #private;
    constructor(config: Config | null);
    valuesForProperty(property: string): string[];
}
export declare function ariaMetadata(): ARIAMetadata;
export declare class Attribute {
    #private;
    constructor(config: AttributeConfig);
    getEnum(): string[];
}
