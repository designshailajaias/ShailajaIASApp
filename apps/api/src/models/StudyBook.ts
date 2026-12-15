import mongoose, { Schema, Document, Types } from 'mongoose';

export type StudyModuleType = 'course' | 'ca_magazine' | 'resource';
export type StudyBookType = 'textbook' | 'ca_prelims' | 'ca_mains';
export type StudyStage = 'draft' | 'published';
export type StudyBlockKind =
    | 'heading'
    | 'paragraph'
    | 'bullet'
    | 'sub_bullet'
    | 'box'
    | 'table'
    | 'image'
    | 'map'
    | 'page';
export type StudyPracticeKind = 'mcq' | 'pyq' | 'mains';
export type StudyMediaKind = 'image' | 'thumbnail' | 'map' | 'page';

export interface IStudyBook extends Document {
    bookId: string;
    stage: StudyStage;
    moduleType: StudyModuleType;
    bookType: StudyBookType;
    category: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    title: string;
    subtitle?: string;
    edition?: string;
    language: string;
    deskStatus: string;
    isPublished: boolean;
    publishedAt?: Date;
    isDeleted: boolean;
    createdBy?: Types.ObjectId;
    updatedBy?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const StudyBookSchema = new Schema<IStudyBook>(
    {
        bookId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        moduleType: { type: String, enum: ['course', 'ca_magazine', 'resource'], default: 'course', index: true },
        bookType: { type: String, enum: ['textbook', 'ca_prelims', 'ca_mains'], required: true },
        category: { type: String, default: 'general', trim: true, index: true },
        gsPaper: { type: String, default: '', trim: true },
        subject: { type: String, default: '', trim: true },
        iconKey: { type: String, default: 'all-subjects', trim: true },
        title: { type: String, required: true, trim: true },
        subtitle: { type: String, default: '', trim: true },
        edition: { type: String, default: '', trim: true },
        language: { type: String, default: 'en', trim: true },
        deskStatus: { type: String, default: 'draft', trim: true },
        isPublished: { type: Boolean, default: false, index: true },
        publishedAt: Date,
        isDeleted: { type: Boolean, default: false, index: true },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);
StudyBookSchema.index({ bookId: 1, stage: 1 }, { unique: true });

export interface IStudyChapter extends Document {
    chapterId: string;
    stage: StudyStage;
    bookId: string;
    order: number;
    title: string;
    youtubeUrl?: string;
    videoDuration?: string;
    durationSeconds: number;
    isDeleted: boolean;
}

const StudyChapterSchema = new Schema<IStudyChapter>(
    {
        chapterId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        bookId: { type: String, required: true, trim: true, index: true },
        order: { type: Number, default: 1 },
        title: { type: String, required: true, trim: true },
        youtubeUrl: { type: String, default: '', trim: true },
        videoDuration: { type: String, default: '', trim: true },
        durationSeconds: { type: Number, default: 0 },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyChapterSchema.index({ chapterId: 1, stage: 1 }, { unique: true });
StudyChapterSchema.index({ bookId: 1, stage: 1, order: 1 });

export interface IStudySubchapter extends Document {
    subchapterId: string;
    stage: StudyStage;
    chapterId: string;
    bookId: string;
    order: number;
    title: string;
    videoStart?: string;
    videoStartSeconds: number;
    question?: string;
    gsPaper?: string;
    tags: string[];
    isDeleted: boolean;
}

const StudySubchapterSchema = new Schema<IStudySubchapter>(
    {
        subchapterId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        chapterId: { type: String, required: true, trim: true, index: true },
        bookId: { type: String, required: true, trim: true, index: true },
        order: { type: Number, default: 1 },
        title: { type: String, required: true, trim: true },
        videoStart: { type: String, default: '00:00', trim: true },
        videoStartSeconds: { type: Number, default: 0 },
        question: { type: String, default: '', trim: true },
        gsPaper: { type: String, default: '', trim: true },
        tags: { type: [String], default: [] },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudySubchapterSchema.index({ subchapterId: 1, stage: 1 }, { unique: true });
StudySubchapterSchema.index({ chapterId: 1, stage: 1, order: 1 });

export interface IStudyTopic extends Document {
    topicId: string;
    stage: StudyStage;
    month?: string;
    subject?: string;
    category?: string;
    title: string;
    source?: string;
    sourceUrl?: string;
    inNews?: string;
    pyqScore: number;
    thumbnailMediaId?: string;
    status?: string;
    isDeleted: boolean;
}

const StudyTopicSchema = new Schema<IStudyTopic>(
    {
        topicId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        month: { type: String, default: '', trim: true },
        subject: { type: String, default: '', trim: true },
        category: { type: String, default: '', trim: true },
        title: { type: String, required: true, trim: true },
        source: { type: String, default: '', trim: true },
        sourceUrl: { type: String, default: '', trim: true },
        inNews: { type: String, default: '', trim: true },
        pyqScore: { type: Number, default: 0 },
        thumbnailMediaId: { type: String, default: '', trim: true },
        status: { type: String, default: 'final', trim: true },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyTopicSchema.index({ topicId: 1, stage: 1 }, { unique: true });

export interface IStudyPlacement extends Document {
    bookId: string;
    chapterId: string;
    stage: StudyStage;
    order: number;
    topicId: string;
    videoStart?: string;
    videoStartSeconds: number;
    isDeleted: boolean;
}

const StudyPlacementSchema = new Schema<IStudyPlacement>(
    {
        bookId: { type: String, required: true, trim: true },
        chapterId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        order: { type: Number, default: 1 },
        topicId: { type: String, required: true, trim: true, index: true },
        videoStart: { type: String, default: '00:00', trim: true },
        videoStartSeconds: { type: Number, default: 0 },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyPlacementSchema.index({ bookId: 1, chapterId: 1, topicId: 1, stage: 1 }, { unique: true });
StudyPlacementSchema.index({ chapterId: 1, stage: 1, order: 1 });

export interface IStudyBlockRecord extends Document {
    blockId: string;
    stage: StudyStage;
    parentId: string;
    order: number;
    type: StudyBlockKind;
    text: string;
    html: string;
    mediaId?: string;
    caption?: string;
    videoStart?: string;
    videoStartSeconds?: number;
    version: number;
    updatedOn?: string;
    isDeleted: boolean;
}

const StudyBlockRecordSchema = new Schema<IStudyBlockRecord>(
    {
        blockId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        parentId: { type: String, required: true, trim: true, index: true },
        order: { type: Number, default: 1 },
        type: {
            type: String,
            enum: ['heading', 'paragraph', 'bullet', 'sub_bullet', 'box', 'table', 'image', 'map', 'page'],
            required: true,
        },
        text: { type: String, default: '' },
        html: { type: String, default: '' },
        mediaId: { type: String, default: '', trim: true },
        caption: { type: String, default: '', trim: true },
        videoStart: { type: String, default: '', trim: true },
        videoStartSeconds: { type: Number },
        version: { type: Number, default: 1 },
        updatedOn: { type: String, default: '', trim: true },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyBlockRecordSchema.index({ blockId: 1, stage: 1 }, { unique: true });
StudyBlockRecordSchema.index({ parentId: 1, stage: 1, order: 1 });

export interface IStudyPractice extends Document {
    questionId: string;
    stage: StudyStage;
    parentId: string;
    kind: StudyPracticeKind;
    year?: string;
    question: string;
    statements: string[];
    optionA?: string;
    optionB?: string;
    optionC?: string;
    optionD?: string;
    answer?: string;
    explanation?: string;
    showInNotes: boolean;
    order: number;
    isDeleted: boolean;
}

const StudyPracticeSchema = new Schema<IStudyPractice>(
    {
        questionId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        parentId: { type: String, required: true, trim: true, index: true },
        kind: { type: String, enum: ['mcq', 'pyq', 'mains'], required: true },
        year: { type: String, default: '', trim: true },
        question: { type: String, required: true },
        statements: { type: [String], default: [] },
        optionA: { type: String, default: '' },
        optionB: { type: String, default: '' },
        optionC: { type: String, default: '' },
        optionD: { type: String, default: '' },
        answer: { type: String, default: '', trim: true },
        explanation: { type: String, default: '' },
        showInNotes: { type: Boolean, default: false },
        order: { type: Number, default: 1 },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyPracticeSchema.index({ questionId: 1, stage: 1 }, { unique: true });
StudyPracticeSchema.index({ parentId: 1, stage: 1, order: 1 });

export interface IStudyMedia extends Document {
    mediaId: string;
    stage: StudyStage;
    fileName: string;
    driveFileId?: string;
    kind: StudyMediaKind;
    altText?: string;
    storedUrl?: string;
    storedKey?: string;
    isDeleted: boolean;
}

const StudyMediaSchema = new Schema<IStudyMedia>(
    {
        mediaId: { type: String, required: true, trim: true },
        stage: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
        fileName: { type: String, default: '', trim: true },
        driveFileId: { type: String, default: '', trim: true },
        kind: { type: String, enum: ['image', 'thumbnail', 'map', 'page'], default: 'image' },
        altText: { type: String, default: '', trim: true },
        storedUrl: { type: String, default: '', trim: true },
        storedKey: { type: String, default: '', trim: true },
        isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
);
StudyMediaSchema.index({ mediaId: 1, stage: 1 }, { unique: true });

export interface IStudyParentAnnotation extends Document {
    userId: Types.ObjectId;
    parentId: string; // subchapterId or topicId — shared automatically across books for CA Prelims topics!
    highlights: {
        id: string;
        blockId: string;
        blockVersion?: number;
        startOffset: number;
        endOffset: number;
        style: 'hl' | 'ul';
        color: string;
    }[];
    inlineNotes: {
        id: string;
        blockId: string;
        blockVersion?: number;
        offset: number;
        text: string;
    }[];
    textBoxes: {
        id: string;
        blockId: string;
        blockVersion?: number;
        dx: number;
        dy: number;
        width?: number;
        text: string;
    }[];
    inkStrokes: {
        id: string;
        blockId: string;
        blockVersion?: number;
        baseOffsetY: number;
        tool: 'pen' | 'hpen';
        color: string;
        strokeWidth: number;
        points: [number, number][];
    }[];
    mcqAnswers: Record<string, number>;
    bookmarks: Record<string, boolean>;
    updatedAt: Date;
}

const StudyParentAnnotationSchema = new Schema<IStudyParentAnnotation>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        parentId: { type: String, required: true, trim: true, index: true },
        highlights: { type: Schema.Types.Mixed, default: [] },
        inlineNotes: { type: Schema.Types.Mixed, default: [] },
        textBoxes: { type: Schema.Types.Mixed, default: [] },
        inkStrokes: { type: Schema.Types.Mixed, default: [] },
        mcqAnswers: { type: Schema.Types.Mixed, default: {} },
        bookmarks: { type: Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);
StudyParentAnnotationSchema.index({ userId: 1, parentId: 1 }, { unique: true });

export const StudyBook = mongoose.model<IStudyBook>('StudyBook', StudyBookSchema);
export const StudyChapter = mongoose.model<IStudyChapter>('StudyChapter', StudyChapterSchema);
export const StudySubchapter = mongoose.model<IStudySubchapter>('StudySubchapter', StudySubchapterSchema);
export const StudyTopic = mongoose.model<IStudyTopic>('StudyTopic', StudyTopicSchema);
export const StudyPlacement = mongoose.model<IStudyPlacement>('StudyPlacement', StudyPlacementSchema);
export const StudyBlockRecord = mongoose.model<IStudyBlockRecord>('StudyBlockRecord', StudyBlockRecordSchema);
export const StudyPractice = mongoose.model<IStudyPractice>('StudyPractice', StudyPracticeSchema);
export const StudyMedia = mongoose.model<IStudyMedia>('StudyMedia', StudyMediaSchema);
export const StudyParentAnnotation = mongoose.model<IStudyParentAnnotation>(
    'StudyParentAnnotation',
    StudyParentAnnotationSchema
);
