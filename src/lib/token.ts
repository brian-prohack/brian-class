import crypto from 'crypto';

const SECRET_KEY = process.env.NEXTAUTH_SECRET || "fallback-secret-key-for-dev";

// Generate a token valid for a specific duration
export function generateDynamicToken(): string {
  const timestamp = Date.now();
  // Create HMAC using sha256
  const hmac = crypto.createHmac('sha256', SECRET_KEY);
  hmac.update(timestamp.toString());
  const signature = hmac.digest('hex');
  
  return `${timestamp}.${signature}`;
}

// Verify if the token is valid and not expired
export function verifyDynamicToken(token: string, maxAgeMs: number = 10000): boolean {
  if (!token || !token.includes('.')) return false;
  
  const [timestampStr, signature] = token.split('.');
  const timestamp = parseInt(timestampStr, 10);
  
  if (isNaN(timestamp)) return false;
  
  // Check expiration
  const now = Date.now();
  if (now - timestamp > maxAgeMs || timestamp > now + 5000) {
    // Expired or from the future (allow 5s clock skew)
    return false;
  }
  
  // Verify signature
  const hmac = crypto.createHmac('sha256', SECRET_KEY);
  hmac.update(timestampStr);
  const expectedSignature = hmac.digest('hex');
  
  return signature === expectedSignature;
}
