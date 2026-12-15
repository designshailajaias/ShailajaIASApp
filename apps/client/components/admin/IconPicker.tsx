'use client';

import React, { useEffect, useMemo, useState } from 'react';
import UniformIcon, { fetchBackendIcons, invalidateBackendIconsCache } from '@/components/icons/UniformIcon';
import { UNIFORM_ICONS, type UniformIconCategory, type UniformIconItem } from '@/components/icons/iconRegistry';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface IconPickerProps {
    value?: string;
    onChange: (iconKey: string) => void;
    categoryFilter?: UniformIconCategory | 'all';
    token?: string | null;
    allowUpload?: boolean;
    label?: string;
}

const CATEGORIES: { value: UniformIconCategory | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'subject', label: 'Subjects' },
    { value: 'paper', label: 'Papers' },
    { value: 'module', label: 'Modules' },
    { value: 'resource', label: 'Resources' },
    { value: 'test', label: 'Tests' },
    { value: 'ui', label: 'UI' },
];

export default function IconPicker({
    value = '',
    onChange,
    categoryFilter = 'all',
    token,
    allowUpload = false,
    label = 'Icon (Blue & Gold Uniform Set)',
}: IconPickerProps) {
    const [open, setOpen] = useState(false);
    const [icons, setIcons] = useState<UniformIconItem[]>(UNIFORM_ICONS);
    const [cat, setCat] = useState<UniformIconCategory | 'all'>(categoryFilter);
    const [search, setSearch] = useState('');

    // Custom SVG upload state
    const [showNewForm, setShowNewForm] = useState(false);
    const [newKey, setNewKey] = useState('');
    const [newLabel, setNewLabel] = useState('');
    const [newCat, setNewCat] = useState<UniformIconCategory>('subject');
    const [newSvg, setNewSvg] = useState('');
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState('');

    useEffect(() => {
        fetchBackendIcons().then((map) => {
            setIcons(Object.values(map));
        });
    }, []);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return icons.filter((ic) => {
            if (cat !== 'all' && ic.category !== cat) return false;
            if (!q) return true;
            return (
                ic.key.includes(q) ||
                ic.label.toLowerCase().includes(q) ||
                ic.tags.some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [icons, cat, search]);

    const selectedIcon = icons.find((i) => i.key === value);

    const handleUploadNew = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        setErr('');
        setSaving(true);
        try {
            const res = await fetch(`${API_URL}/api/icons`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    key: newKey,
                    label: newLabel,
                    category: newCat,
                    svgContent: newSvg,
                }),
            });
            const data = await res.json();
            if (!data.success) {
                setErr(data.message || 'Failed to save icon');
            } else {
                invalidateBackendIconsCache();
                const updated = await fetchBackendIcons();
                setIcons(Object.values(updated));
                onChange(data.data.key);
                setShowNewForm(false);
                setOpen(false);
                setNewKey('');
                setNewLabel('');
                setNewSvg('');
            }
        } catch {
            setErr('Network error while saving icon');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-1.5">
            {label && <label className="block text-xs font-semibold text-ink">{label}</label>}
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-subtle bg-white hover:border-brand-navy/40 transition-colors text-left"
            >
                <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                        <UniformIcon iconKey={value || 'all-subjects'} size={24} />
                    </span>
                    <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink truncate">
                            {selectedIcon ? selectedIcon.label : (value || 'Choose an icon')}
                        </span>
                        <span className="block text-[11px] text-ink-muted truncate">
                            {value ? `key: ${value}` : 'Blue (#163C68) & Gold (#D29713) uniform SVG'}
                        </span>
                    </span>
                </span>
                <span className="text-xs font-semibold text-brand-amber shrink-0">Change</span>
            </button>

            {open && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-subtle shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
                        <div className="px-5 py-4 border-b border-subtle flex items-center justify-between gap-3">
                            <div>
                                <h3 className="font-headline text-lg font-bold text-ink">Select Uniform Icon</h3>
                                <p className="text-xs text-ink-muted">Blue &amp; Gold line-diagram library from backend</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="w-8 h-8 rounded-lg bg-surface-muted text-ink font-bold hover:bg-subtle"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-4 border-b border-subtle space-y-3 bg-surface-soft">
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by subject, GS paper, or key..."
                                    className="flex-1 min-w-[180px] h-9 px-3 rounded-xl border border-subtle bg-white text-sm text-ink"
                                />
                                {allowUpload && token && (
                                    <button
                                        type="button"
                                        onClick={() => setShowNewForm((v) => !v)}
                                        className="h-9 px-3 rounded-xl bg-brand-navy text-white text-xs font-semibold"
                                    >
                                        {showNewForm ? 'Back to Library' : '+ Add SVG'}
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                                {CATEGORIES.map((c) => (
                                    <button
                                        key={c.value}
                                        type="button"
                                        onClick={() => setCat(c.value)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                                            cat === c.value
                                                ? 'bg-brand-navy text-white'
                                                : 'bg-white border border-subtle text-ink-secondary hover:bg-surface-muted'
                                        }`}
                                    >
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {showNewForm ? (
                            <form onSubmit={handleUploadNew} className="p-5 space-y-3 overflow-y-auto">
                                {err && <p className="text-xs text-red-600 font-semibold">{err}</p>}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-ink mb-1">Key (slug)</label>
                                        <input
                                            required
                                            value={newKey}
                                            onChange={(e) => setNewKey(e.target.value)}
                                            placeholder="e.g. polity-custom"
                                            className="w-full h-9 px-3 rounded-lg border border-subtle text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-ink mb-1">Label</label>
                                        <input
                                            required
                                            value={newLabel}
                                            onChange={(e) => setNewLabel(e.target.value)}
                                            placeholder="Display name"
                                            className="w-full h-9 px-3 rounded-lg border border-subtle text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-ink mb-1">Category</label>
                                        <select
                                            value={newCat}
                                            onChange={(e) => setNewCat(e.target.value as UniformIconCategory)}
                                            className="w-full h-9 px-2 rounded-lg border border-subtle text-sm bg-white"
                                        >
                                            {CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
                                                <option key={c.value} value={c.value}>{c.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-ink mb-1">SVG Markup (&lt;svg ...&gt;)</label>
                                    <textarea
                                        required
                                        rows={5}
                                        value={newSvg}
                                        onChange={(e) => setNewSvg(e.target.value)}
                                        placeholder='<svg viewBox="0 0 24 24" ...>'
                                        className="w-full p-2.5 rounded-lg border border-subtle text-xs font-mono"
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowNewForm(false)}
                                        className="px-4 py-2 rounded-xl border border-subtle text-xs font-semibold"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-4 py-2 rounded-xl bg-brand-amber text-white text-xs font-semibold disabled:opacity-50"
                                    >
                                        {saving ? 'Saving...' : 'Save to Backend'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="p-4 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                                {filtered.map((ic) => {
                                    const active = ic.key === value;
                                    return (
                                        <button
                                            key={ic.key}
                                            type="button"
                                            onClick={() => {
                                                onChange(ic.key);
                                                setOpen(false);
                                            }}
                                            className={`p-2.5 rounded-xl border flex flex-col items-center gap-2 text-center transition-all ${
                                                active
                                                    ? 'border-brand-amber bg-brand-gold-bg ring-2 ring-brand-gold/40'
                                                    : 'border-subtle bg-white hover:bg-surface-soft'
                                            }`}
                                        >
                                            <span className="w-10 h-10 rounded-xl bg-surface-muted flex items-center justify-center">
                                                <UniformIcon iconKey={ic.key} size={26} />
                                            </span>
                                            <span className="text-[11px] font-semibold text-ink leading-tight line-clamp-2">
                                                {ic.label}
                                            </span>
                                        </button>
                                    );
                                })}
                                {filtered.length === 0 && (
                                    <p className="col-span-full text-center text-sm text-ink-muted py-8">
                                        No matching icons found.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
