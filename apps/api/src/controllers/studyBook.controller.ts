import type { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import {
    StudyBook,
    StudyChapter,
    StudySubchapter,
    StudyTopic,
    StudyPlacement,
    StudyBlockRecord,
    StudyPractice,
    StudyMedia,
    StudyParentAnnotation,
    type StudyModuleType,
    type StudyStage,
} from '../models/StudyBook.js';
import {
    parseStudyWorkbookBuffer,
    parseStudyWorkbookGoogleSheet,
    type ParsedStudyWorkbook,
} from '../services/study-workbook.service.js';
import {
    extractZipMediaMap,
    fetchFromGoogleDrive,
    storeStudyMediaBuffer,
} from '../services/study-media.service.js';

function inferIconKey(subject?: string, category?: string, moduleType?: string): string {
    const s = `${subject || ''} ${category || ''}`.toLowerCase();
    if (s.includes('polity')) return 'polity';
    if (s.includes('econom')) return 'economy';
    if (s.includes('environ') || s.includes('ecolog')) return 'environment';
    if (s.includes('geog')) return 'geography';
    if (s.includes('internat') || s.includes('ir')) return 'ir';
    if (s.includes('sci')) return 'scitech';
    if (s.includes('secur')) return 'security';
    if (s.includes('ethic')) return 'ethics';
    if (s.includes('essay')) return 'essay';
    if (s.includes('csat')) return 'csat';
    if (s.includes('modern')) return 'modern';
    if (s.includes('art') || s.includes('ancient') || s.includes('culture')) return 'amac';
    if (s.includes('disast')) return 'disaster';
    if (s.includes('govern')) return 'governance';
    if (s.includes('scheme')) return 'schemes';
    if (moduleType === 'ca_magazine') return 'ca-magazines';
    if (moduleType === 'resource') return 'res-books';
    return 'video-courses';
}

async function upsertDraftFromWorkbook(
    parsed: ParsedStudyWorkbook,
    meta: {
        moduleType: StudyModuleType;
        category: string;
        gsPaper: string;
        subject: string;
        iconKey: string;
        subtitle: string;
        uploadScope: 'book' | 'chapter';
        userId?: string;
    },
    zipMap: Map<string, { buffer: Buffer; fileName: string }> | null
) {
    const stage: StudyStage = 'draft';
    const uploadedBookIds = parsed.books.map((b) => b.bookId);
    const uploadedChapterIds = parsed.chapters.map((c) => c.chapterId);

    // 1. Media ingestion (zip or Google Drive -> website storage)
    const mediaWarnings: string[] = [...parsed.warnings];
    for (const m of parsed.media) {
        const existing = await StudyMedia.findOne({ mediaId: m.mediaId, stage }).lean();
        let storedUrl = existing?.storedUrl || '';
        let storedKey = existing?.storedKey || '';

        let buf: Buffer | null = null;
        let actualName = m.fileName;
        if (zipMap) {
            const zipHit =
                zipMap.get((m.fileName || '').toLowerCase()) ||
                zipMap.get(m.mediaId.toLowerCase());
            if (zipHit) {
                buf = zipHit.buffer;
                actualName = zipHit.fileName;
            }
        }
        if (!buf && m.driveFileId) {
            buf = await fetchFromGoogleDrive(m.driveFileId);
        }
        if (buf) {
            const saved = await storeStudyMediaBuffer(buf, m.mediaId, actualName);
            storedUrl = saved.storedUrl;
            storedKey = saved.storedKey;
        } else if (!storedUrl) {
            mediaWarnings.push(`Media "${m.mediaId}" (${m.fileName}) could not be fetched yet; upload a media zip or share the Drive file publicly.`);
        }

        await StudyMedia.findOneAndUpdate(
            { mediaId: m.mediaId, stage },
            {
                $set: {
                    mediaId: m.mediaId,
                    stage,
                    fileName: m.fileName,
                    driveFileId: m.driveFileId,
                    kind: m.kind,
                    altText: m.altText,
                    storedUrl,
                    storedKey,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 2. Books
    for (const b of parsed.books) {
        const existing = await StudyBook.findOne({ bookId: b.bookId, stage }).lean();
        await StudyBook.findOneAndUpdate(
            { bookId: b.bookId, stage },
            {
                $set: {
                    bookId: b.bookId,
                    stage,
                    moduleType: meta.moduleType || existing?.moduleType || 'course',
                    bookType: b.bookType,
                    category: meta.category || existing?.category || 'general',
                    gsPaper: meta.gsPaper || existing?.gsPaper || '',
                    subject: meta.subject || existing?.subject || '',
                    iconKey: meta.iconKey || existing?.iconKey || inferIconKey(meta.subject || b.title, meta.category, meta.moduleType),
                    title: b.title,
                    subtitle: meta.subtitle || existing?.subtitle || '',
                    edition: b.edition,
                    language: b.language,
                    deskStatus: b.deskStatus,
                    isDeleted: false,
                    updatedBy: meta.userId,
                },
                $setOnInsert: {
                    isPublished: false,
                    createdBy: meta.userId,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 3. Chapters (soft-delete missing chapters ONLY if uploadScope === 'book')
    if (meta.uploadScope === 'book') {
        await StudyChapter.updateMany(
            { bookId: { $in: uploadedBookIds }, stage, chapterId: { $nin: uploadedChapterIds } },
            { $set: { isDeleted: true } }
        );
    }
    for (const c of parsed.chapters) {
        await StudyChapter.findOneAndUpdate(
            { chapterId: c.chapterId, stage },
            {
                $set: {
                    chapterId: c.chapterId,
                    stage,
                    bookId: c.bookId,
                    order: c.order,
                    title: c.title,
                    youtubeUrl: c.youtubeUrl,
                    videoDuration: c.videoDuration,
                    durationSeconds: c.durationSeconds,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 4. Subchapters (soft-delete removed subchapters inside uploaded chapters)
    const uploadedSubIds = parsed.subchapters.map((s) => s.subchapterId);
    if (uploadedChapterIds.length > 0) {
        await StudySubchapter.updateMany(
            { chapterId: { $in: uploadedChapterIds }, stage, subchapterId: { $nin: uploadedSubIds } },
            { $set: { isDeleted: true } }
        );
    }
    for (const s of parsed.subchapters) {
        await StudySubchapter.findOneAndUpdate(
            { subchapterId: s.subchapterId, stage },
            {
                $set: {
                    subchapterId: s.subchapterId,
                    stage,
                    chapterId: s.chapterId,
                    bookId: s.bookId,
                    order: s.order,
                    title: s.title,
                    videoStart: s.videoStart,
                    videoStartSeconds: s.videoStartSeconds,
                    question: s.question,
                    gsPaper: s.gsPaper,
                    tags: s.tags,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 5. Topics & Placements (ca_prelims)
    for (const t of parsed.topics) {
        await StudyTopic.findOneAndUpdate(
            { topicId: t.topicId, stage },
            {
                $set: {
                    topicId: t.topicId,
                    stage,
                    month: t.month,
                    subject: t.subject,
                    category: t.category,
                    title: t.title,
                    source: t.source,
                    sourceUrl: t.sourceUrl,
                    inNews: t.inNews,
                    pyqScore: t.pyqScore,
                    thumbnailMediaId: t.thumbnailMediaId,
                    status: t.status,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    if (uploadedChapterIds.length > 0 && parsed.placements.length > 0) {
        const placementKeys = new Set(parsed.placements.map((p) => `${p.bookId}::${p.chapterId}::${p.topicId}`));
        const existingPlacements = await StudyPlacement.find({ chapterId: { $in: uploadedChapterIds }, stage });
        for (const ep of existingPlacements) {
            if (!placementKeys.has(`${ep.bookId}::${ep.chapterId}::${ep.topicId}`)) {
                ep.isDeleted = true;
                await ep.save();
            }
        }
    }
    for (const p of parsed.placements) {
        await StudyPlacement.findOneAndUpdate(
            { bookId: p.bookId, chapterId: p.chapterId, topicId: p.topicId, stage },
            {
                $set: {
                    bookId: p.bookId,
                    chapterId: p.chapterId,
                    stage,
                    order: p.order,
                    topicId: p.topicId,
                    videoStart: p.videoStart,
                    videoStartSeconds: p.videoStartSeconds,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 6. Blocks (soft-delete removed block_ids within touched parentIds)
    const touchedParentIds = Array.from(
        new Set([...parsed.subchapters.map((s) => s.subchapterId), ...parsed.topics.map((t) => t.topicId)])
    );
    const uploadedBlockIds = parsed.blocks.map((b) => b.blockId);
    if (touchedParentIds.length > 0) {
        await StudyBlockRecord.updateMany(
            { parentId: { $in: touchedParentIds }, stage, blockId: { $nin: uploadedBlockIds } },
            { $set: { isDeleted: true } }
        );
    }
    for (const blk of parsed.blocks) {
        await StudyBlockRecord.findOneAndUpdate(
            { blockId: blk.blockId, stage },
            {
                $set: {
                    blockId: blk.blockId,
                    stage,
                    parentId: blk.parentId,
                    order: blk.order,
                    type: blk.type,
                    text: blk.text,
                    html: blk.html,
                    mediaId: blk.mediaId,
                    caption: blk.caption,
                    videoStart: blk.videoStart,
                    videoStartSeconds: blk.videoStartSeconds,
                    version: blk.version,
                    updatedOn: blk.updatedOn,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    // 7. Practice (soft-delete removed question_ids within touched parentIds)
    const uploadedQuestionIds = parsed.practice.map((q) => q.questionId);
    if (touchedParentIds.length > 0) {
        await StudyPractice.updateMany(
            { parentId: { $in: touchedParentIds }, stage, questionId: { $nin: uploadedQuestionIds } },
            { $set: { isDeleted: true } }
        );
    }
    for (const pq of parsed.practice) {
        await StudyPractice.findOneAndUpdate(
            { questionId: pq.questionId, stage },
            {
                $set: {
                    questionId: pq.questionId,
                    stage,
                    parentId: pq.parentId,
                    kind: pq.kind,
                    year: pq.year,
                    question: pq.question,
                    statements: pq.statements,
                    optionA: pq.optionA,
                    optionB: pq.optionB,
                    optionC: pq.optionC,
                    optionD: pq.optionD,
                    answer: pq.answer,
                    explanation: pq.explanation,
                    showInNotes: pq.showInNotes,
                    order: pq.order,
                    isDeleted: false,
                },
            },
            { upsert: true, new: true }
        );
    }

    return { uploadedBookIds, mediaWarnings };
}

// @desc    Validate & import Study-Mode workbook into Draft stage
// @route   POST /api/study-books/import
// @access  Private/Admin
export const importStudyWorkbook = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const files = (req as Request & { files?: Record<string, Express.Multer.File[]> }).files;
        const workbookFile = files?.workbook?.[0] || (req as Request & { file?: Express.Multer.File }).file;
        const mediaZipFile = files?.mediaZip?.[0];
        const sheetUrl = (req.body.sheetUrl as string | undefined)?.trim();

        if (!workbookFile && !sheetUrl) {
            res.status(400).json({ success: false, message: 'Provide an .xlsx workbook or a public Google Sheet URL' });
            return;
        }

        const parsed = workbookFile
            ? parseStudyWorkbookBuffer(workbookFile.buffer)
            : await parseStudyWorkbookGoogleSheet(sheetUrl!);

        if (parsed.errors.length > 0) {
            res.status(400).json({
                success: false,
                message: `Validation failed with ${parsed.errors.length} error(s). Fix the highlighted rows and re-upload.`,
                errors: parsed.errors,
                warnings: parsed.warnings,
            });
            return;
        }

        const zipMap = mediaZipFile ? extractZipMediaMap(mediaZipFile.buffer) : null;
        const moduleType = (req.body.moduleType || 'course') as StudyModuleType;
        const category = String(req.body.category || 'general').trim();
        const gsPaper = String(req.body.gsPaper || '').trim();
        const subject = String(req.body.subject || '').trim();
        const iconKey = String(req.body.iconKey || '').trim();
        const subtitle = String(req.body.subtitle || '').trim();
        const uploadScope = req.body.uploadScope === 'chapter' ? 'chapter' : 'book';

        const { uploadedBookIds, mediaWarnings } = await upsertDraftFromWorkbook(
            parsed,
            {
                moduleType,
                category,
                gsPaper,
                subject,
                iconKey,
                subtitle,
                uploadScope,
                userId: req.user?._id ? String(req.user._id) : undefined,
            },
            zipMap
        );

        res.json({
            success: true,
            message: 'Workbook validated and saved as Draft. Preview and click Publish to make it live.',
            data: {
                bookIds: uploadedBookIds,
                counts: {
                    books: parsed.books.length,
                    chapters: parsed.chapters.length,
                    subchapters: parsed.subchapters.length,
                    topics: parsed.topics.length,
                    placements: parsed.placements.length,
                    blocks: parsed.blocks.length,
                    practice: parsed.practice.length,
                    media: parsed.media.length,
                },
                warnings: mediaWarnings,
            },
        });
    } catch (error) {
        console.error('importStudyWorkbook error:', error);
        res.status(400).json({ success: false, message: (error as Error).message || 'Import failed' });
    }
};

// @desc    Promote Draft StudyBook (and its chapters, subchapters/topics, blocks, practice, media) to Published
// @route   POST /api/study-books/:bookId/publish
// @access  Private/Admin
export const publishStudyBook = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { bookId } = req.params;
        const draftBook = await StudyBook.findOne({ bookId, stage: 'draft', isDeleted: false }).lean();
        if (!draftBook) {
            res.status(404).json({ success: false, message: `Draft book "${bookId}" not found` });
            return;
        }

        const now = new Date();
        // 1. Promote Book
        await StudyBook.findOneAndUpdate(
            { bookId, stage: 'published' },
            {
                $set: {
                    bookId: draftBook.bookId,
                    stage: 'published',
                    moduleType: draftBook.moduleType,
                    bookType: draftBook.bookType,
                    category: draftBook.category,
                    gsPaper: draftBook.gsPaper,
                    subject: draftBook.subject,
                    iconKey: draftBook.iconKey,
                    title: draftBook.title,
                    subtitle: draftBook.subtitle,
                    edition: draftBook.edition,
                    language: draftBook.language,
                    deskStatus: draftBook.deskStatus,
                    isPublished: true,
                    publishedAt: now,
                    isDeleted: false,
                    updatedBy: req.user?._id,
                },
            },
            { upsert: true, new: true }
        );
        await StudyBook.updateOne({ bookId, stage: 'draft' }, { $set: { isPublished: true, publishedAt: now } });

        // 2. Promote Chapters (preserve soft-delete state by ID)
        const draftChapters = await StudyChapter.find({ bookId, stage: 'draft' }).lean();
        for (const ch of draftChapters) {
            await StudyChapter.findOneAndUpdate(
                { chapterId: ch.chapterId, stage: 'published' },
                {
                    $set: {
                        chapterId: ch.chapterId,
                        stage: 'published',
                        bookId: ch.bookId,
                        order: ch.order,
                        title: ch.title,
                        youtubeUrl: ch.youtubeUrl,
                        videoDuration: ch.videoDuration,
                        durationSeconds: ch.durationSeconds,
                        isDeleted: ch.isDeleted,
                    },
                },
                { upsert: true }
            );
        }

        const parentIds: string[] = [];
        const mediaIds = new Set<string>();

        // 3. Promote Subchapters (textbook / ca_mains)
        const draftSubs = await StudySubchapter.find({ bookId, stage: 'draft' }).lean();
        for (const sub of draftSubs) {
            parentIds.push(sub.subchapterId);
            await StudySubchapter.findOneAndUpdate(
                { subchapterId: sub.subchapterId, stage: 'published' },
                {
                    $set: {
                        subchapterId: sub.subchapterId,
                        stage: 'published',
                        chapterId: sub.chapterId,
                        bookId: sub.bookId,
                        order: sub.order,
                        title: sub.title,
                        videoStart: sub.videoStart,
                        videoStartSeconds: sub.videoStartSeconds,
                        question: sub.question,
                        gsPaper: sub.gsPaper,
                        tags: sub.tags,
                        isDeleted: sub.isDeleted,
                    },
                },
                { upsert: true }
            );
        }

        // 4. Promote Placements & Topics (ca_prelims)
        const draftPlacements = await StudyPlacement.find({ bookId, stage: 'draft' }).lean();
        const topicIdList = Array.from(new Set(draftPlacements.map((p) => p.topicId)));
        for (const pl of draftPlacements) {
            await StudyPlacement.findOneAndUpdate(
                { bookId: pl.bookId, chapterId: pl.chapterId, topicId: pl.topicId, stage: 'published' },
                {
                    $set: {
                        bookId: pl.bookId,
                        chapterId: pl.chapterId,
                        stage: 'published',
                        order: pl.order,
                        topicId: pl.topicId,
                        videoStart: pl.videoStart,
                        videoStartSeconds: pl.videoStartSeconds,
                        isDeleted: pl.isDeleted,
                    },
                },
                { upsert: true }
            );
        }
        if (topicIdList.length > 0) {
            const draftTopics = await StudyTopic.find({ topicId: { $in: topicIdList }, stage: 'draft' }).lean();
            for (const tp of draftTopics) {
                parentIds.push(tp.topicId);
                if (tp.thumbnailMediaId) mediaIds.add(tp.thumbnailMediaId);
                await StudyTopic.findOneAndUpdate(
                    { topicId: tp.topicId, stage: 'published' },
                    {
                        $set: {
                            topicId: tp.topicId,
                            stage: 'published',
                            month: tp.month,
                            subject: tp.subject,
                            category: tp.category,
                            title: tp.title,
                            source: tp.source,
                            sourceUrl: tp.sourceUrl,
                            inNews: tp.inNews,
                            pyqScore: tp.pyqScore,
                            thumbnailMediaId: tp.thumbnailMediaId,
                            status: tp.status,
                            isDeleted: tp.isDeleted,
                        },
                    },
                    { upsert: true }
                );
            }
        }

        // 5. Promote Blocks & Practice for all touched parents
        if (parentIds.length > 0) {
            const draftBlocks = await StudyBlockRecord.find({ parentId: { $in: parentIds }, stage: 'draft' }).lean();
            for (const blk of draftBlocks) {
                if (blk.mediaId) mediaIds.add(blk.mediaId);
                await StudyBlockRecord.findOneAndUpdate(
                    { blockId: blk.blockId, stage: 'published' },
                    {
                        $set: {
                            blockId: blk.blockId,
                            stage: 'published',
                            parentId: blk.parentId,
                            order: blk.order,
                            type: blk.type,
                            text: blk.text,
                            html: blk.html,
                            mediaId: blk.mediaId,
                            caption: blk.caption,
                            videoStart: blk.videoStart,
                            videoStartSeconds: blk.videoStartSeconds,
                            version: blk.version,
                            updatedOn: blk.updatedOn,
                            isDeleted: blk.isDeleted,
                        },
                    },
                    { upsert: true }
                );
            }

            const draftPractice = await StudyPractice.find({ parentId: { $in: parentIds }, stage: 'draft' }).lean();
            for (const pq of draftPractice) {
                await StudyPractice.findOneAndUpdate(
                    { questionId: pq.questionId, stage: 'published' },
                    {
                        $set: {
                            questionId: pq.questionId,
                            stage: 'published',
                            parentId: pq.parentId,
                            kind: pq.kind,
                            year: pq.year,
                            question: pq.question,
                            statements: pq.statements,
                            optionA: pq.optionA,
                            optionB: pq.optionB,
                            optionC: pq.optionC,
                            optionD: pq.optionD,
                            answer: pq.answer,
                            explanation: pq.explanation,
                            showInNotes: pq.showInNotes,
                            order: pq.order,
                            isDeleted: pq.isDeleted,
                        },
                    },
                    { upsert: true }
                );
            }
        }

        // 6. Promote referenced Media
        if (mediaIds.size > 0) {
            const draftMedia = await StudyMedia.find({ mediaId: { $in: Array.from(mediaIds) }, stage: 'draft' }).lean();
            for (const m of draftMedia) {
                await StudyMedia.findOneAndUpdate(
                    { mediaId: m.mediaId, stage: 'published' },
                    {
                        $set: {
                            mediaId: m.mediaId,
                            stage: 'published',
                            fileName: m.fileName,
                            driveFileId: m.driveFileId,
                            kind: m.kind,
                            altText: m.altText,
                            storedUrl: m.storedUrl,
                            storedKey: m.storedKey,
                            isDeleted: m.isDeleted,
                        },
                    },
                    { upsert: true }
                );
            }
        }

        res.json({ success: true, message: `Book "${draftBook.title}" published successfully.` });
    } catch (error) {
        console.error('publishStudyBook error:', error);
        res.status(500).json({ success: false, message: 'Failed to publish study book' });
    }
};

// @desc    List StudyBooks (Public sees published only; Admin with includeDrafts=true sees drafts + published status)
// @route   GET /api/study-books
// @access  Public / Optional Admin
export const listStudyBooks = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { moduleType, category, gsPaper, bookType, includeDrafts } = req.query;
        const isAdminDraftView = includeDrafts === 'true' && req.user?.role === 'admin';

        const filter: Record<string, unknown> = {
            isDeleted: false,
            stage: isAdminDraftView ? 'draft' : 'published',
        };
        if (!isAdminDraftView) {
            filter.isPublished = true;
        }
        if (moduleType && typeof moduleType === 'string' && moduleType !== 'all') {
            filter.moduleType = moduleType;
        }
        if (category && typeof category === 'string' && category !== 'all') {
            filter.category = category;
        }
        if (gsPaper && typeof gsPaper === 'string' && gsPaper !== 'all') {
            filter.gsPaper = gsPaper;
        }
        if (bookType && typeof bookType === 'string' && bookType !== 'all') {
            filter.bookType = bookType;
        }

        const books = await StudyBook.find(filter).sort({ updatedAt: -1 }).lean();

        // Attach chapter counts
        const bookIds = books.map((b) => b.bookId);
        const chapterCounts = await StudyChapter.aggregate([
            { $match: { bookId: { $in: bookIds }, stage: isAdminDraftView ? 'draft' : 'published', isDeleted: false } },
            { $group: { _id: '$bookId', count: { $sum: 1 }, totalSeconds: { $sum: '$durationSeconds' } } },
        ]);
        const countMap = new Map(chapterCounts.map((c) => [c._id, c]));

        const enriched = books.map((b) => ({
            ...b,
            chapterCount: countMap.get(b.bookId)?.count || 0,
            totalDurationSeconds: countMap.get(b.bookId)?.totalSeconds || 0,
        }));

        res.json({ success: true, data: enriched });
    } catch (error) {
        console.error('listStudyBooks error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Get full StudyBook payload for Study Mode viewer (published by default; draft only for admin)
// @route   GET /api/study-books/:bookId
// @access  Public (draft requires admin)
export const getStudyBookFull = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { bookId } = req.params;
        const requestedStage = req.query.stage === 'draft' ? 'draft' : 'published';
        if (requestedStage === 'draft' && req.user?.role !== 'admin') {
            res.status(403).json({ success: false, message: 'Admin access required to preview drafts' });
            return;
        }

        const book = await StudyBook.findOne({
            bookId,
            stage: requestedStage,
            isDeleted: false,
            ...(requestedStage === 'published' ? { isPublished: true } : {}),
        }).lean();

        if (!book) {
            res.status(404).json({ success: false, message: 'Study book not found' });
            return;
        }

        const chapters = await StudyChapter.find({
            bookId,
            stage: requestedStage,
            isDeleted: false,
        })
            .sort({ order: 1 })
            .lean();

        const chapterIds = chapters.map((c) => c.chapterId);

        let subchapters: any[] = [];
        let placements: any[] = [];
        let topicsMap = new Map<string, any>();
        const parentIds: string[] = [];

        if (book.bookType === 'ca_prelims') {
            placements = await StudyPlacement.find({
                bookId,
                chapterId: { $in: chapterIds },
                stage: requestedStage,
                isDeleted: false,
            })
                .sort({ order: 1 })
                .lean();

            const topicIds = Array.from(new Set(placements.map((p) => p.topicId)));
            const topics = await StudyTopic.find({
                topicId: { $in: topicIds },
                stage: requestedStage,
                isDeleted: false,
            }).lean();
            topicsMap = new Map(topics.map((t) => [t.topicId, t]));
            parentIds.push(...topicIds);
        } else {
            subchapters = await StudySubchapter.find({
                bookId,
                chapterId: { $in: chapterIds },
                stage: requestedStage,
                isDeleted: false,
            })
                .sort({ order: 1 })
                .lean();
            parentIds.push(...subchapters.map((s) => s.subchapterId));
        }

        const allBlocks = await StudyBlockRecord.find({
            parentId: { $in: parentIds },
            stage: requestedStage,
            isDeleted: false,
        })
            .sort({ order: 1 })
            .lean();

        const allPractice = await StudyPractice.find({
            parentId: { $in: parentIds },
            stage: requestedStage,
            isDeleted: false,
        })
            .sort({ order: 1 })
            .lean();

        const mediaIds = new Set<string>();
        allBlocks.forEach((b) => {
            if (b.mediaId) mediaIds.add(b.mediaId);
        });
        topicsMap.forEach((t) => {
            if (t.thumbnailMediaId) mediaIds.add(t.thumbnailMediaId);
        });

        const mediaDocs = await StudyMedia.find({
            mediaId: { $in: Array.from(mediaIds) },
            stage: requestedStage,
            isDeleted: false,
        }).lean();
        const mediaMap = Object.fromEntries(mediaDocs.map((m) => [m.mediaId, m]));

        const blocksByParent = new Map<string, any[]>();
        for (const blk of allBlocks) {
            const arr = blocksByParent.get(blk.parentId) || [];
            arr.push({
                ...blk,
                media: blk.mediaId ? mediaMap[blk.mediaId] || null : null,
            });
            blocksByParent.set(blk.parentId, arr);
        }

        const practiceByParent = new Map<string, any[]>();
        for (const pq of allPractice) {
            const arr = practiceByParent.get(pq.parentId) || [];
            arr.push(pq);
            practiceByParent.set(pq.parentId, arr);
        }

        const populatedChapters = chapters.map((ch) => {
            if (book.bookType === 'ca_prelims') {
                const chPlacements = placements.filter((p) => p.chapterId === ch.chapterId);
                const units = chPlacements
                    .map((pl) => {
                        const topic = topicsMap.get(pl.topicId);
                        if (!topic) return null;
                        return {
                            parentId: topic.topicId,
                            order: pl.order,
                            title: topic.title,
                            videoStart: pl.videoStart,
                            videoStartSeconds: pl.videoStartSeconds,
                            topic: {
                                ...topic,
                                thumbnail: topic.thumbnailMediaId ? mediaMap[topic.thumbnailMediaId] || null : null,
                            },
                            blocks: blocksByParent.get(topic.topicId) || [],
                            practice: practiceByParent.get(topic.topicId) || [],
                        };
                    })
                    .filter(Boolean);
                return { ...ch, units };
            }

            const chSubs = subchapters.filter((s) => s.chapterId === ch.chapterId);
            const units = chSubs.map((sub) => ({
                parentId: sub.subchapterId,
                order: sub.order,
                title: sub.title,
                videoStart: sub.videoStart,
                videoStartSeconds: sub.videoStartSeconds,
                question: sub.question,
                gsPaper: sub.gsPaper,
                tags: sub.tags,
                blocks: blocksByParent.get(sub.subchapterId) || [],
                practice: practiceByParent.get(sub.subchapterId) || [],
            }));
            return { ...ch, units };
        });

        res.json({
            success: true,
            data: {
                book,
                chapters: populatedChapters,
                mediaMap,
            },
        });
    } catch (error) {
        console.error('getStudyBookFull error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Update StudyBook CMS metadata (moduleType, category, gsPaper, subject, iconKey, subtitle)
// @route   PUT /api/study-books/:bookId
// @access  Private/Admin
export const updateStudyBookMeta = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { bookId } = req.params;
        const patch: Record<string, unknown> = {};
        if (req.body.moduleType) patch.moduleType = req.body.moduleType;
        if (req.body.category !== undefined) patch.category = req.body.category;
        if (req.body.gsPaper !== undefined) patch.gsPaper = req.body.gsPaper;
        if (req.body.subject !== undefined) patch.subject = req.body.subject;
        if (req.body.iconKey !== undefined) patch.iconKey = req.body.iconKey;
        if (req.body.subtitle !== undefined) patch.subtitle = req.body.subtitle;
        if (req.user?._id) patch.updatedBy = req.user._id;

        const updated = await StudyBook.updateMany({ bookId }, { $set: patch });
        if (updated.matchedCount === 0) {
            res.status(404).json({ success: false, message: 'Study book not found' });
            return;
        }
        const doc = await StudyBook.findOne({ bookId, stage: 'draft' }).lean();
        res.json({ success: true, data: doc });
    } catch (error) {
        console.error('updateStudyBookMeta error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Get student annotations for a list of parentIds (subchapterId or topicId — shared across books)
// @route   GET /api/study-books/annotations/query?parentIds=...
// @access  Private (Student)
export const getStudyParentAnnotations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const raw = String(req.query.parentIds || '').trim();
        const parentIds = raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
        if (parentIds.length === 0) {
            res.json({ success: true, data: {} });
            return;
        }

        const docs = await StudyParentAnnotation.find({
            userId: req.user?._id,
            parentId: { $in: parentIds },
        }).lean();

        const byParent = Object.fromEntries(docs.map((d) => [d.parentId, d]));
        res.json({ success: true, data: byParent });
    } catch (error) {
        console.error('getStudyParentAnnotations error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Save student annotations for a parentId (shared across books for ca_prelims topics)
// @route   PUT /api/study-books/annotations/:parentId
// @access  Private (Student)
export const saveStudyParentAnnotations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { parentId } = req.params;
        const { highlights, inlineNotes, textBoxes, inkStrokes, mcqAnswers, bookmarks } = req.body;

        const updateFields: Record<string, unknown> = {};
        if (Array.isArray(highlights)) updateFields.highlights = highlights;
        if (Array.isArray(inlineNotes)) updateFields.inlineNotes = inlineNotes;
        if (Array.isArray(textBoxes)) updateFields.textBoxes = textBoxes;
        if (Array.isArray(inkStrokes)) updateFields.inkStrokes = inkStrokes;
        if (mcqAnswers && typeof mcqAnswers === 'object') updateFields.mcqAnswers = mcqAnswers;
        if (bookmarks && typeof bookmarks === 'object') updateFields.bookmarks = bookmarks;

        const doc = await StudyParentAnnotation.findOneAndUpdate(
            { userId: req.user?._id, parentId },
            { $set: updateFields },
            { new: true, upsert: true }
        );

        res.json({ success: true, data: doc });
    } catch (error) {
        console.error('saveStudyParentAnnotations error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
