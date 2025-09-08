'use client';

import { cleanupFirebaseConnection, database, initializeFirebaseConnection } from '@/lib/firebase';
import { DataSnapshot, get, off, onValue, ref } from 'firebase/database';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseFirebaseSubscriptionOptions {
  enabled?: boolean;
  onError?: (error: Error) => void;
  onConnectionChange?: (connected: boolean) => void;
}

interface UseFirebaseSubscriptionReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  connected: boolean;
  refetch: () => Promise<void>;
}

export function useFirebaseSubscription<T>(
  path: string,
  options: UseFirebaseSubscriptionOptions = {}
): UseFirebaseSubscriptionReturn<T> {
  const { enabled = true, onError, onConnectionChange } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [connected, setConnected] = useState(false);

  const pathRef = useRef(path);
  const optionsRef = useRef(options);
  const subscriptionRef = useRef<(() => void) | null>(null);
  const isMountedRef = useRef(true);

  // Update refs when dependencies change
  useEffect(() => {
    pathRef.current = path;
    optionsRef.current = options;
  });

  const handleData = useCallback((snapshot: DataSnapshot) => {
    if (!isMountedRef.current) return;

    try {
      const value = snapshot.val();
      setData(value);
      setLoading(false);
      setError(null);

      if (!connected) {
        setConnected(true);
        onConnectionChange?.(true);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to parse data');
      setError(error);
      setLoading(false);
      onError?.(error);
    }
  }, [connected, onError, onConnectionChange]);

  const handleError = useCallback((err: Error) => {
    if (!isMountedRef.current) return;

    setError(err);
    setLoading(false);
    setConnected(false);
    onError?.(err);
    onConnectionChange?.(false);
  }, [onError, onConnectionChange]);

  const subscribe = useCallback(() => {
    if (!enabled || !path) return;

    try {
      const dbRef = ref(database, path);

      // Set up the subscription
      subscriptionRef.current = onValue(
        dbRef,
        handleData,
        (error) => {
          console.error('Firebase subscription error:', error);
          handleError(error);
        }
      );

      console.log('Subscribed to Firebase path:', path);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to subscribe');
      handleError(error);
    }
  }, [enabled, path, handleData, handleError]);

  const unsubscribe = useCallback(() => {
    if (subscriptionRef.current) {
      try {
        const dbRef = ref(database, pathRef.current);
        off(dbRef, 'value', subscriptionRef.current);
        subscriptionRef.current = null;
        console.log('Unsubscribed from Firebase path:', pathRef.current);
      } catch (err) {
        console.error('Error unsubscribing from Firebase:', err);
      }
    }
  }, []);

  const refetch = useCallback(async () => {
    if (!path) return;

    setLoading(true);
    try {
      const dbRef = ref(database, path);
      const snapshot = await get(dbRef);
      handleData(snapshot);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to refetch');
      handleError(error);
    }
  }, [path, handleData, handleError]);

  // Initialize Firebase connection
  useEffect(() => {
    initializeFirebaseConnection();

    return () => {
      cleanupFirebaseConnection();
    };
  }, []);

  // Manage subscription lifecycle
  useEffect(() => {
    if (enabled) {
      subscribe();
    } else {
      unsubscribe();
    }

    return () => {
      unsubscribe();
    };
  }, [enabled, subscribe, unsubscribe]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      unsubscribe();
    };
  }, [unsubscribe]);

  return {
    data,
    loading,
    error,
    connected,
    refetch,
  };
}

// Hook for subscribing to multiple items
export function useFirebaseSubscriptions<T>(
  paths: string[],
  options: UseFirebaseSubscriptionOptions = {}
): UseFirebaseSubscriptionReturn<T[]> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [connected, setConnected] = useState(false);

  const subscriptionsRef = useRef<Map<string, () => void>>(new Map());
  const isMountedRef = useRef(true);

  const handleItemUpdate = useCallback((path: string, itemData: T) => {
    if (!isMountedRef.current) return;

    setData(prevData => {
      const newData = [...prevData];
      const index = paths.indexOf(path);

      if (index !== -1) {
        newData[index] = itemData;
      } else {
        newData.push(itemData);
      }

      return newData;
    });

    setLoading(false);
    setConnected(true);
  }, [paths]);

  const handleItemError = useCallback((path: string, err: Error) => {
    if (!isMountedRef.current) return;

    console.error(`Firebase subscription error for ${path}:`, err);
    setError(err);
    setConnected(false);
  }, []);

  const subscribeToItems = useCallback(() => {
    paths.forEach(path => {
      if (!path) return;

      try {
        const dbRef = ref(database, path);

        const unsubscribe = onValue(
          dbRef,
          (snapshot) => {
            const value = snapshot.val();
            handleItemUpdate(path, value);
          },
          (error) => {
            handleItemError(path, error);
          }
        );

        subscriptionsRef.current.set(path, unsubscribe);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(`Failed to subscribe to ${path}`);
        handleItemError(path, error);
      }
    });
  }, [paths, handleItemUpdate, handleItemError]);

  const unsubscribeFromItems = useCallback(() => {
    subscriptionsRef.current.forEach((unsubscribe, path) => {
      try {
        const dbRef = ref(database, path);
        off(dbRef, 'value', unsubscribe);
      } catch (err) {
        console.error(`Error unsubscribing from ${path}:`, err);
      }
    });
    subscriptionsRef.current.clear();
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    const promises = paths.map(async (path) => {
      if (!path) return null;

      try {
        const dbRef = ref(database, path);
        const snapshot = await get(dbRef);
        return snapshot.val();
      } catch (err) {
        console.error(`Error refetching ${path}:`, err);
        return null;
      }
    });

    try {
      const results = await Promise.all(promises);
      setData(results.filter(Boolean));
      setLoading(false);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to refetch all items');
      setError(error);
      setLoading(false);
    }
  }, [paths]);

  useEffect(() => {
    if (options.enabled !== false) {
      subscribeToItems();
    }

    return () => {
      unsubscribeFromItems();
    };
  }, [options.enabled, subscribeToItems, unsubscribeFromItems]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      unsubscribeFromItems();
    };
  }, [unsubscribeFromItems]);

  return {
    data,
    loading,
    error,
    connected,
    refetch,
  };
}

export default useFirebaseSubscription;
