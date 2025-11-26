import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68989211d9ba9f4fc184398d", 
  requiresAuth: true // Ensure authentication is required for all operations
});
