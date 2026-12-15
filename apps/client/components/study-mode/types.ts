export type VideoProviderType = 'youtube' | 'bunny' | 'custom';

export interface PdfFile {
    title: string;
    pdfUrl: string;
    pdfKey?: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export interface StudyBlock {
    blockId: string;
    type:
        | 'paragraph'
        | 'heading3'
        | 'heading'
        | 'list'
        | 'ordered_list'
        | 'bullet'
        | 'sub_bullet'
        | 'box'
        | 'table'
        | 'image'
        | 'map'
        | 'page'
        | 'grid2'
        | 'html';
    htmlEn: string;
    htmlHi?: string;
    boxLabel?: string;
    // StudyBook workbook fields
    text?: string;
    html?: string;
    version?: number;
    updatedOn?: string;
    mediaId?: string;
    mediaUrl?: string;
    caption?: string;
    videoStart?: string;
    videoStartSeconds?: number;
    isDeleted?: boolean;
    media?: {
        mediaId?: string;
        storedUrl?: string;
        caption?: string;
        mimeType?: string;
    } | null;
}

export interface StudySection {
    sectionId: string;
    timestampSeconds: number;
    shortTitleEn: string;
    shortTitleHi?: string;
    titleEn: string;
    titleHi?: string;
    blocks: StudyBlock[];
    summaryBullets?: string[];
    recallPrompts?: string[];
}

export interface PyqItem {
    id: string;
    sectionIndex: number;
    year: string;
    question: string;
    outline: string[];
}

export interface FlashcardItem {
    id: string;
    sectionIndex: number;
    front: string;
    back: string;
}

export interface VideoItem {
    _id?: string;
    title: string;
    description?: string;
    videoProvider: VideoProviderType;
    videoUrl: string;
    durationSeconds?: number;
    notesText?: string;
    pdfFiles: PdfFile[];
    introHtmlEn?: string;
    introHtmlHi?: string;
    chapterKickEn?: string;
    chapterKickHi?: string;
    studySections?: StudySection[];
    pyqs?: PyqItem[];
    flashcards?: FlashcardItem[];
    prelimsQuizId?: string;
    prelimsDiscussionVideoUrl?: string;
    prelimsDiscussionVideoProvider?: VideoProviderType;
    mainsPracticeTestId?: string;
    mainsQuestionText?: string;
    mainsModelAnswer?: string;
    mainsDiscussionVideoUrl?: string;
    mainsDiscussionVideoProvider?: VideoProviderType;
    helpContactInfo?: string;
    faqs: FaqItem[];
    isPracticeLocked?: boolean;
    isHelpLocked?: boolean;
}

export interface CourseNode {
    _id: string;
    title: string;
    description?: string;
    parent?: string | null;
    order: number;
    level: 'course' | 'subject' | 'topic' | 'subtopic';
    videos: VideoItem[];
    contentTabs?: any[];
    isPublished: boolean;
    isPracticeLocked?: boolean;
    isHelpLocked?: boolean;
    isLocked: boolean;
    children?: CourseNode[];
}

export interface QuizQuestion {
    _id?: string;
    questionText?: string;
    question?: string;
    options: string[];
    correctOptionIndex?: number;
    correctIndex?: number;
    explanation?: string;
    subject?: string;
    sectionIndex?: number;
    questionHi?: string;
    optionsHi?: string[];
    explanationHi?: string;
}

export interface FetchedQuiz {
    _id: string;
    title: string;
    description?: string;
    questions: QuizQuestion[];
}

export interface MainsQuestionItem {
    _id?: string;
    questionText: string;
    difficultyLevel?: 'Easy' | 'Moderate' | 'Difficult';
    marks?: number;
    wordLimit?: number;
    topicTags?: string[];
    approach?: string;
    modelAnswer: string;
    sectionIndex?: number;
}

export interface FetchedMpt {
    _id: string;
    title: string;
    subjectCategory?: string;
    questions?: MainsQuestionItem[];
    questionText?: string;
    modelAnswer?: string;
    pdfUrl?: string;
}

export type StudyBookKind = 'textbook' | 'ca_prelims' | 'ca_mains';
export type StudyModuleKind = 'course' | 'ca_magazine' | 'resource';

export interface StudyTopicMeta {
    topicId: string;
    month?: string;
    subject?: string;
    category?: string;
    title: string;
    source?: string;
    sourceUrl?: string;
    inNews?: string;
    pyqScore?: number;
    thumbnailMediaId?: string;
    thumbnail?: { storedUrl?: string; caption?: string } | null;
}

export interface StudyPracticeItem {
    questionId: string;
    parentId: string;
    kind: 'mcq' | 'pyq' | 'mains' | 'flashcard';
    year?: string;
    question: string;
    statements?: string[];
    optionA?: string;
    optionB?: string;
    optionC?: string;
    optionD?: string;
    answer?: string;
    explanation?: string;
    showInNotes?: boolean;
    order?: number;
}

export interface StudySectionExtended extends StudySection {
    parentId?: string;
    topicMeta?: StudyTopicMeta;
    mainsQuestion?: string;
    gsPaper?: string;
    tags?: string[];
    inlinePyqs?: StudyPracticeItem[];
}

export interface StudyBookUnit {
    parentId: string;
    order: number;
    title: string;
    videoStart?: string;
    videoStartSeconds: number;
    question?: string;
    gsPaper?: string;
    tags?: string[];
    topic?: StudyTopicMeta;
    blocks: StudyBlock[];
    practice: StudyPracticeItem[];
}

export interface StudyBookChapter {
    chapterId: string;
    bookId: string;
    order: number;
    title: string;
    youtubeUrl?: string;
    videoDuration?: string;
    durationSeconds: number;
    units: StudyBookUnit[];
}

export interface StudyBookMeta {
    _id: string;
    bookId: string;
    stage: 'draft' | 'published';
    bookType: StudyBookKind;
    moduleType: StudyModuleKind;
    title: string;
    subtitle?: string;
    category?: string;
    gsPaper?: string;
    subject?: string;
    iconKey?: string;
    version: number;
    isPublished?: boolean;
    publishedAt?: string;
    chapterCount?: number;
    totalDurationSeconds?: number;
}

export interface HighlightAnnotation {
    id: string;
    blockId: string;
    blockVersion?: number;
    startOffset: number;
    endOffset: number;
    style: 'hl' | 'ul';
    color: string;
}

export interface InlineNoteAnnotation {
    id: string;
    blockId: string;
    offset: number;
    text: string;
}

export interface TextBoxAnnotation {
    id: string;
    blockId: string;
    dx: number;
    dy: number;
    width?: number;
    text: string;
}

export interface InkStrokeAnnotation {
    id: string;
    blockId: string;
    baseOffsetY: number;
    tool: 'pen' | 'hpen';
    color: string;
    strokeWidth: number;
    points: [number, number][];
}

export interface ChapterAnnotationState {
    highlights: HighlightAnnotation[];
    inlineNotes: InlineNoteAnnotation[];
    textBoxes: TextBoxAnnotation[];
    inkStrokes: InkStrokeAnnotation[];
    recallProgress: Record<string, string>;
    flashcardProgress: Record<string, 'again' | 'got'>;
    mcqAnswers: Record<string, number>;
    bookmarks: Record<string, boolean>;
    lastVideoTime: number;
}

export type StudyLayoutMode = 'laptop' | 'portrait' | 'land';
export type StudyViewMode = 'notes' | 'summary' | 'recall';
export type StudyTheme = 'day' | 'sepia' | 'night';
export type StudyLang = 'en' | 'hi';
export type PracticeTab = 'pre' | 'mains' | 'pyq' | 'cards';
export type AnnotationMode = 'hl' | 'ul' | 'note' | 'pen' | 'hpen';
export type ActiveTool = 'mark' | 'note' | 'pen' | 'hpen' | 'er' | null;

export const HIGHLIGHT_COLORS = [
    { hex: '#FACC15', labelEn: 'Important', labelHi: 'महत्वपूर्ण' },
    { hex: '#86EFAC', labelEn: 'Facts & dates', labelHi: 'तथ्य व तिथियाँ' },
    { hex: '#F9A8D4', labelEn: 'PYQ link', labelHi: 'PYQ से जुड़ा' },
    { hex: '#93C5FD', labelEn: 'Revise later', labelHi: 'बाद में दोहराएँ' },
] as const;

export function formatTime(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) {
        return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function extractYouTubeId(url: string = ''): string {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2]?.length === 11 ? match[2] : '';
}
