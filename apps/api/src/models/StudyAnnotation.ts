import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IHighlightAnnotation {
    id: string;
    blockId: string;
    blockVersion?: number;
    startOffset: number;
    endOffset: number;
    style: 'hl' | 'ul';
    color: string;
}

export interface IInlineNoteAnnotation {
    id: string;
    blockId: string;
    blockVersion?: number;
    offset: number;
    text: string;
}

export interface ITextBoxAnnotation {
    id: string;
    blockId: string;
    blockVersion?: number;
    dx: number;
    dy: number;
    width?: number;
    text: string;
}

export interface IInkStrokeAnnotation {
    id: string;
    blockId: string;
    blockVersion?: number;
    baseOffsetY: number;
    tool: 'pen' | 'hpen';
    color: string;
    strokeWidth: number;
    points: [number, number][]; // Relative [dx, dy] to block top in 760px canonical units
}

export interface IStudyAnnotation extends Document {
    userId: Types.ObjectId;
    courseId: Types.ObjectId;
    chapterId: Types.ObjectId;
    videoIndex: number;
    highlights: IHighlightAnnotation[];
    inlineNotes: IInlineNoteAnnotation[];
    textBoxes: ITextBoxAnnotation[];
    inkStrokes: IInkStrokeAnnotation[];
    recallProgress: Record<string, string>;
    flashcardProgress: Record<string, 'again' | 'got'>;
    mcqAnswers: Record<string, number>;
    bookmarks: Record<string, boolean>;
    lastVideoTime: number;
    createdAt: Date;
    updatedAt: Date;
}

const HighlightSchema = new Schema<IHighlightAnnotation>(
    {
        id: { type: String, required: true },
        blockId: { type: String, required: true },
        startOffset: { type: Number, required: true },
        endOffset: { type: Number, required: true },
        style: { type: String, enum: ['hl', 'ul'], default: 'hl' },
        color: { type: String, default: '#FACC15' },
    },
    { _id: false }
);

const InlineNoteSchema = new Schema<IInlineNoteAnnotation>(
    {
        id: { type: String, required: true },
        blockId: { type: String, required: true },
        offset: { type: Number, required: true },
        text: { type: String, required: true, maxlength: 400 },
    },
    { _id: false }
);

const TextBoxSchema = new Schema<ITextBoxAnnotation>(
    {
        id: { type: String, required: true },
        blockId: { type: String, required: true },
        dx: { type: Number, required: true },
        dy: { type: Number, required: true },
        width: { type: Number },
        text: { type: String, required: true, maxlength: 120 },
    },
    { _id: false }
);

const InkStrokeSchema = new Schema<IInkStrokeAnnotation>(
    {
        id: { type: String, required: true },
        blockId: { type: String, required: true },
        baseOffsetY: { type: Number, default: 0 },
        tool: { type: String, enum: ['pen', 'hpen'], default: 'pen' },
        color: { type: String, default: '#1D4ED8' },
        strokeWidth: { type: Number, default: 2.6 },
        points: { type: [[Number]], default: [] },
    },
    { _id: false }
);

const StudyAnnotationSchema = new Schema<IStudyAnnotation>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        courseId: { type: Schema.Types.ObjectId, ref: 'CourseNode', required: true },
        chapterId: { type: Schema.Types.ObjectId, ref: 'CourseNode', required: true },
        videoIndex: { type: Number, default: 0 },
        highlights: { type: [HighlightSchema], default: [] },
        inlineNotes: { type: [InlineNoteSchema], default: [] },
        textBoxes: { type: [TextBoxSchema], default: [] },
        inkStrokes: { type: [InkStrokeSchema], default: [] },
        recallProgress: { type: Schema.Types.Mixed, default: {} },
        flashcardProgress: { type: Schema.Types.Mixed, default: {} },
        mcqAnswers: { type: Schema.Types.Mixed, default: {} },
        bookmarks: { type: Schema.Types.Mixed, default: {} },
        lastVideoTime: { type: Number, default: 0 },
    },
    { timestamps: true }
);

StudyAnnotationSchema.index({ userId: 1, chapterId: 1, videoIndex: 1 }, { unique: true });

export const StudyAnnotation = mongoose.model<IStudyAnnotation>('StudyAnnotation', StudyAnnotationSchema);
export default StudyAnnotation;
