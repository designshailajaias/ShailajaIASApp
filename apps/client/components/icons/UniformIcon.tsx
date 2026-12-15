'use client';

import React, { useEffect, useState } from 'react';
import { UNIFORM_ICON_MAP, type UniformIconItem } from './iconRegistry';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

let dynamicIconsCache: Record<string, UniformIconItem> | null = null;
let dynamicIconsPromise: Promise<Record<string, UniformIconItem>> | null = null;

export async function fetchBackendIcons(): Promise<Record<string, UniformIconItem>> {
    if (dynamicIconsCache) return dynamicIconsCache;
    if (!dynamicIconsPromise) {
        dynamicIconsPromise = fetch(`${API_URL}/api/icons`)
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                const map: Record<string, UniformIconItem> = { ...UNIFORM_ICON_MAP };
                if (json?.success && Array.isArray(json.data)) {
                    for (const item of json.data as UniformIconItem[]) {
                        if (item?.key && item?.svgContent) {
                            map[item.key] = item;
                        }
                    }
                }
                dynamicIconsCache = map;
                return map;
            })
            .catch(() => ({ ...UNIFORM_ICON_MAP }));
    }
    return dynamicIconsPromise;
}

export function invalidateBackendIconsCache(): void {
    dynamicIconsCache = null;
    dynamicIconsPromise = null;
}

interface UniformIconProps {
    iconKey?: string | null;
    fallbackKey?: string;
    size?: number;
    className?: string;
    label?: string;
}

function resizeSvgMarkup(svg: string, size: number): string {
    return svg
        .replace(/\bwidth="[^"]*"/i, `width="${size}"`)
        .replace(/\bheight="[^"]*"/i, `height="${size}"`);
}

export default function UniformIcon({
    iconKey,
    fallbackKey = 'all-subjects',
    size = 24,
    className = '',
    label,
}: UniformIconProps) {
    const normalizedKey = (iconKey || '').trim().toLowerCase();
    const initial = UNIFORM_ICON_MAP[normalizedKey] || UNIFORM_ICON_MAP[fallbackKey];
    const [resolvedSvg, setResolvedSvg] = useState<string | undefined>(initial?.svgContent);

    useEffect(() => {
        if (!normalizedKey) {
            setResolvedSvg(UNIFORM_ICON_MAP[fallbackKey]?.svgContent);
            return;
        }
        if (UNIFORM_ICON_MAP[normalizedKey]) {
            setResolvedSvg(UNIFORM_ICON_MAP[normalizedKey].svgContent);
            return;
        }
        let active = true;
        fetchBackendIcons().then((map) => {
            if (!active) return;
            setResolvedSvg(map[normalizedKey]?.svgContent || map[fallbackKey]?.svgContent);
        });
        return () => {
            active = false;
        };
    }, [normalizedKey, fallbackKey]);

    if (!resolvedSvg) return null;

    return (
        <span
            className={`inline-flex items-center justify-center shrink-0 ${className}`}
            style={{ width: size, height: size }}
            aria-hidden={label ? undefined : true}
            aria-label={label}
            role={label ? 'img' : undefined}
            dangerouslySetInnerHTML={{ __html: resizeSvgMarkup(resolvedSvg, size) }}
        />
    );
}
