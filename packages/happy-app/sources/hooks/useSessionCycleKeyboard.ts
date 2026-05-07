import { useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { usePathname } from 'expo-router';
import { useVisibleSessionListViewData } from './useVisibleSessionListViewData';
import { useNavigateToSession } from './useNavigateToSession';
import type { SessionListViewItem } from '@/sync/storage';

/**
 * Cmd+Shift+[ and Cmd+Shift+] to cycle through active sessions.
 * Web/desktop only. Different from CMD+K (search modal) — this is instant cycling.
 */
export function useSessionCycleKeyboard(): void {
    const pathname = usePathname();
    const data = useVisibleSessionListViewData();
    const navigateToSession = useNavigateToSession();

    // Extract all session IDs from the visible list (active + inactive)
    const sessionIds = (() => {
        if (!data) return [];
        const ids: string[] = [];
        for (const item of data) {
            if (item.type === 'active-sessions') {
                ids.push(...item.sessions.map(s => s.id));
            } else if (item.type === 'session') {
                ids.push(item.session.id);
            }
        }
        return ids;
    })();

    const currentSessionId = pathname.startsWith('/session/') ? pathname.split('/')[2] : null;

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!e.metaKey || !e.shiftKey) return;
        if (e.key !== '[' && e.key !== ']') return;
        if (!currentSessionId || sessionIds.length <= 1) return;

        const currentIndex = sessionIds.indexOf(currentSessionId);
        if (currentIndex === -1) return;

        e.preventDefault();
        e.stopPropagation();

        const nextIndex = e.key === '['
            ? (currentIndex === 0 ? sessionIds.length - 1 : currentIndex - 1)
            : (currentIndex === sessionIds.length - 1 ? 0 : currentIndex + 1);

        navigateToSession(sessionIds[nextIndex]);
    }, [currentSessionId, sessionIds, navigateToSession]);

    useEffect(() => {
        if (Platform.OS !== 'web') return;
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
}
