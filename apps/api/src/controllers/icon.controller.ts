import type { Request, Response } from 'express';
import { IconAsset, type IconCategory } from '../models/IconAsset.js';
import { UNIFORM_ICON_SEED } from '../data/uniformIcons.js';

function sanitizeSvg(raw: string): string {
    return raw
        .trim()
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

/**
 * Seed default icons idempotently if collection is empty.
 */
async function ensureSeeded(): Promise<void> {
    const count = await IconAsset.estimatedDocumentCount();
    if (count > 0) return;
    await IconAsset.bulkWrite(
        UNIFORM_ICON_SEED.map((item) => ({
            updateOne: {
                filter: { key: item.key },
                update: { $setOnInsert: { ...item, isActive: true } },
                upsert: true,
            },
        }))
    );
}

// @desc    List uniform icons (public, optional category & search filter)
// @route   GET /api/icons
// @access  Public
export const getIcons = async (req: Request, res: Response): Promise<void> => {
    try {
        await ensureSeeded();

        const { category, q, includeInactive } = req.query;
        const filter: Record<string, unknown> = {};
        if (includeInactive !== 'true') {
            filter.isActive = true;
        }
        if (category && typeof category === 'string' && category !== 'all') {
            filter.category = category;
        }
        if (q && typeof q === 'string' && q.trim()) {
            const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            filter.$or = [{ key: regex }, { label: regex }, { tags: regex }];
        }

        const icons = await IconAsset.find(filter)
            .select('key label category svgContent tags isActive updatedAt')
            .sort({ category: 1, label: 1 })
            .lean();

        res.json({ success: true, data: icons });
    } catch (error) {
        console.error('getIcons error:', error);
        res.status(500).json({ success: false, message: 'Failed to load icon library' });
    }
};

// @desc    Get single icon by key
// @route   GET /api/icons/:key
// @access  Public
export const getIconByKey = async (req: Request, res: Response): Promise<void> => {
    try {
        await ensureSeeded();
        const key = String(req.params.key || '').trim().toLowerCase();
        const icon = await IconAsset.findOne({ key, isActive: true }).lean();
        if (!icon) {
            res.status(404).json({ success: false, message: 'Icon not found' });
            return;
        }
        res.json({ success: true, data: icon });
    } catch (error) {
        console.error('getIconByKey error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// @desc    Create or update an icon in the uniform library
// @route   POST /api/icons
// @access  Private/Admin
export const upsertIcon = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = (req as Request & { user?: { _id: string } }).user;
        const rawKey = String(req.body.key || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
        const label = String(req.body.label || '').trim();
        const category = (req.body.category || 'subject') as IconCategory;
        const svgContent = sanitizeSvg(String(req.body.svgContent || ''));
        const tags = Array.isArray(req.body.tags)
            ? req.body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
            : typeof req.body.tags === 'string'
                ? req.body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
                : [];

        if (!rawKey || !label || !svgContent.startsWith('<svg')) {
            res.status(400).json({
                success: false,
                message: 'Valid key, label, and <svg> markup are required',
            });
            return;
        }

        const icon = await IconAsset.findOneAndUpdate(
            { key: rawKey },
            {
                key: rawKey,
                label,
                category,
                svgContent,
                tags,
                isActive: req.body.isActive !== false,
                ...(user?._id ? { createdBy: user._id } : {}),
            },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(201).json({ success: true, data: icon });
    } catch (error) {
        console.error('upsertIcon error:', error);
        res.status(400).json({ success: false, message: (error as Error).message || 'Failed to save icon' });
    }
};

// @desc    Sync/re-seed built-in uniform icons without deleting custom icons
// @route   POST /api/icons/seed-defaults
// @access  Private/Admin
export const seedDefaultIcons = async (_req: Request, res: Response): Promise<void> => {
    try {
        const result = await IconAsset.bulkWrite(
            UNIFORM_ICON_SEED.map((item) => ({
                updateOne: {
                    filter: { key: item.key },
                    update: { $set: { ...item, isActive: true } },
                    upsert: true,
                },
            }))
        );

        res.json({
            success: true,
            message: `Synced ${UNIFORM_ICON_SEED.length} uniform icons`,
            data: { upserted: result.upsertedCount, modified: result.modifiedCount },
        });
    } catch (error) {
        console.error('seedDefaultIcons error:', error);
        res.status(500).json({ success: false, message: 'Failed to sync default icons' });
    }
};

// @desc    Delete an icon by key
// @route   DELETE /api/icons/:key
// @access  Private/Admin
export const deleteIcon = async (req: Request, res: Response): Promise<void> => {
    try {
        const key = String(req.params.key || '').trim().toLowerCase();
        const deleted = await IconAsset.findOneAndDelete({ key });
        if (!deleted) {
            res.status(404).json({ success: false, message: 'Icon not found' });
            return;
        }
        res.json({ success: true, message: 'Icon deleted' });
    } catch (error) {
        console.error('deleteIcon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
