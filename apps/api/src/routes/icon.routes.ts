import { Router, type IRouter } from 'express';
import { protect, adminOnly } from '../middlewares/auth.middleware.js';
import {
    getIcons,
    getIconByKey,
    upsertIcon,
    seedDefaultIcons,
    deleteIcon,
} from '../controllers/icon.controller.js';

const router: IRouter = Router();

router.get('/', getIcons);
router.get('/:key', getIconByKey);
router.post('/seed-defaults', protect, adminOnly, seedDefaultIcons);
router.post('/', protect, adminOnly, upsertIcon);
router.delete('/:key', protect, adminOnly, deleteIcon);

export default router;
