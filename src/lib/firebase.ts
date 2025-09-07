import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase configuration for Hacker News API
const firebaseConfig = {
  // Hacker News Firebase configuration
  databaseURL: 'https://hacker-news.firebaseio.com',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

// Export the app for potential future use
export { app };

// Connection status types
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

// Helper function to get connection state
export const getConnectionState = (): ConnectionState => {
  // This is a simplified implementation
  // In a real app, you'd monitor the actual connection state
  return 'connected';
};

// Initialize database connection
let isInitialized = false;

export const initializeFirebaseConnection = () => {
  if (isInitialized) return;

  try {
    // The Firebase SDK will automatically handle connection
    // We can add connection monitoring here if needed
    isInitialized = true;
    console.log('Firebase connection initialized');
  } catch (error) {
    console.error('Failed to initialize Firebase connection:', error);
  }
};

// Cleanup function
export const cleanupFirebaseConnection = () => {
  if (!isInitialized) return;

  try {
    // Close any active subscriptions
    // Note: Firebase handles cleanup automatically for most cases
    isInitialized = false;
    console.log('Firebase connection cleaned up');
  } catch (error) {
    console.error('Error during Firebase cleanup:', error);
  }
};

export default app;
