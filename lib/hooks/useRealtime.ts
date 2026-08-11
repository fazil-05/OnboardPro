import { useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Custom hook for subscribing to Supabase Realtime changes across one or more tables.
 * Safely handles channel lifecycle, unmounting, debouncing, and hot-module reloading.
 */
export function useRealtimeTables(
  tables: string[],
  onUpdate: () => void,
  channelPrefix = 'rt'
) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    const supabase = createClient();
    const channelName = `${channelPrefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
    
    let timer: NodeJS.Timeout | null = null;
    const debouncedCallback = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        onUpdateRef.current();
      }, 300);
    };

    let channel = supabase.channel(channelName);

    tables.forEach((table) => {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        debouncedCallback
      );
    });

    channel.subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [tables.join(','), channelPrefix]);
}
