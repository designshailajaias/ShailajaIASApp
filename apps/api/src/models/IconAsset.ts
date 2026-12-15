import mongoose, { Schema, Document, Types } from 'mongoose';

export type IconCategory = 'subject' | 'paper' | 'module' | 'resource' | 'test' | 'ui';

export interface IIconAsset extends Document {
    key: string;
    label: string;
    category: IconCategory;
    svgContent: string;
    tags: string[];
    isActive: boolean;
    createdBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const IconAssetSchema = new Schema<IIconAsset>(
    {
        key: {
            type: String,
            required: [true, 'Icon key is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[a-z0-9-]+$/, 'Icon key may only contain lowercase letters, numbers, and hyphens'],
        },
        label: {
            type: String,
            required: [true, 'Icon label is required'],
            trim: true,
        },
        category: {
            type: String,
            enum: ['subject', 'paper', 'module', 'resource', 'test', 'ui'],
            default: 'subject',
            index: true,
        },
        svgContent: {
            type: String,
            required: [true, 'SVG content is required'],
        },
        tags: {
            type: [String],
            default: [],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

export const IconAsset = mongoose.model<IIconAsset>('IconAsset', IconAssetSchema);
export default IconAsset;
