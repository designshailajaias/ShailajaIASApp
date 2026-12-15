import { Router, type IRouter } from 'express';
import multer from 'multer';
import { protect, adminOnly, optionalAuth } from '../middlewares/auth.middleware.js';
import {
    importStudyWorkbook,
    publishStudyBook,
    listStudyBooks,
    getStudyBookFull,
    updateStudyBookMeta,
    getStudyParentAnnotations,
    saveStudyParentAnnotations,
} from '../controllers/studyBook.controller.js';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 80 * 1024 * 1024 },
});

const router: IRouter = Router();

// Student annotation endpoints (shared by parentId across books)
router.get('/annotations/query', protect, getStudyParentAnnotations);
router.put('/annotations/:parentId', protect, saveStudyParentAnnotations);

// Admin ingestion & publish
router.post(
    '/import',
    protect,
    adminOnly,
    upload.fields([
        { name: 'workbook', maxCount: 1 },
        { name: 'mediaZip', maxCount: 1 },
    ]),
    importStudyWorkbook
);
router.post('/:bookId/publish', protect, adminOnly, publishStudyBook);
router.put('/:bookId', protect, adminOnly, updateStudyBookMeta);

// Public / optional-admin listing & full Study Book fetch
router.get('/', optionalAuth, listStudyBooks);
router.get('/:bookId', optionalAuth, getStudyBookFull);

export default router;
