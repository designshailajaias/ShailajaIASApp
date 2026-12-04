import { Router } from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import {
    getChapterAnnotations,
    saveChapterAnnotations,
    getCourseAnnotationsSummary,
} from '../controllers/studyAnnotation.controller.js';

const router: ReturnType<typeof Router> = Router();

router.get('/course/:courseId/summary', protect, getCourseAnnotationsSummary);
router.get('/:chapterId', protect, getChapterAnnotations);
router.put('/:chapterId', protect, saveChapterAnnotations);

export default router;
