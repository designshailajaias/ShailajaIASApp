import type { Response } from 'express';
import mongoose from 'mongoose';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { StudyAnnotation } from '../models/index.js';

/**
 * @desc    Get saved annotations & study progress for a chapter + videoIndex
 * @route   GET /api/study-annotations/:chapterId
 * @access  Private (Student)
 */
export const getChapterAnnotations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { chapterId } = req.params;
        const videoIndex = parseInt(req.query.videoIndex as string, 10) || 0;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            res.status(400).json({ success: false, message: 'Invalid chapter ID' });
            return;
        }

        const doc = await StudyAnnotation.findOne({
            userId: req.user?._id,
            chapterId,
            videoIndex,
        }).lean();

        res.json({
            success: true,
            data: doc || {
                highlights: [],
                inlineNotes: [],
                textBoxes: [],
                inkStrokes: [],
                recallProgress: {},
                flashcardProgress: {},
                mcqAnswers: {},
                bookmarks: {},
                lastVideoTime: 0,
            },
        });
    } catch (error) {
        console.error('getChapterAnnotations error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * @desc    Save/upsert annotations & study progress for a chapter + videoIndex
 * @route   PUT /api/study-annotations/:chapterId
 * @access  Private (Student)
 */
export const saveChapterAnnotations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { chapterId } = req.params;
        const {
            courseId,
            videoIndex = 0,
            highlights,
            inlineNotes,
            textBoxes,
            inkStrokes,
            recallProgress,
            flashcardProgress,
            mcqAnswers,
            bookmarks,
            lastVideoTime,
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(chapterId)) {
            res.status(400).json({ success: false, message: 'Invalid chapter ID' });
            return;
        }

        const updateFields: Record<string, unknown> = {
            courseId: courseId && mongoose.Types.ObjectId.isValid(courseId) ? courseId : chapterId,
        };

        if (Array.isArray(highlights)) updateFields.highlights = highlights;
        if (Array.isArray(inlineNotes)) updateFields.inlineNotes = inlineNotes;
        if (Array.isArray(textBoxes)) updateFields.textBoxes = textBoxes;
        if (Array.isArray(inkStrokes)) updateFields.inkStrokes = inkStrokes;
        if (recallProgress && typeof recallProgress === 'object') updateFields.recallProgress = recallProgress;
        if (flashcardProgress && typeof flashcardProgress === 'object') updateFields.flashcardProgress = flashcardProgress;
        if (mcqAnswers && typeof mcqAnswers === 'object') updateFields.mcqAnswers = mcqAnswers;
        if (bookmarks && typeof bookmarks === 'object') updateFields.bookmarks = bookmarks;
        if (typeof lastVideoTime === 'number' && !Number.isNaN(lastVideoTime)) {
            updateFields.lastVideoTime = Math.max(0, lastVideoTime);
        }

        const doc = await StudyAnnotation.findOneAndUpdate(
            {
                userId: req.user?._id,
                chapterId,
                videoIndex: Number(videoIndex) || 0,
            },
            { $set: updateFields },
            { new: true, upsert: true, runValidators: true }
        );

        res.json({ success: true, data: doc });
    } catch (error) {
        console.error('saveChapterAnnotations error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * @desc    Get summary list of chapters where student has saved markings (used by chapter drawer indicator)
 * @route   GET /api/study-annotations/course/:courseId/summary
 * @access  Private (Student)
 */
export const getCourseAnnotationsSummary = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            res.status(400).json({ success: false, message: 'Invalid course ID' });
            return;
        }

        const docs = await StudyAnnotation.find({
            userId: req.user?._id,
            courseId,
        })
            .select('chapterId videoIndex highlights inlineNotes textBoxes inkStrokes lastVideoTime')
            .lean();

        const summary = docs.map((d) => ({
            chapterId: d.chapterId,
            videoIndex: d.videoIndex,
            hasMarkings:
                (d.highlights?.length || 0) +
                (d.inlineNotes?.length || 0) +
                (d.textBoxes?.length || 0) +
                (d.inkStrokes?.length || 0) > 0,
            lastVideoTime: d.lastVideoTime || 0,
        }));

        res.json({ success: true, data: summary });
    } catch (error) {
        console.error('getCourseAnnotationsSummary error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
