const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface JWTPayload {
    userId: number;
    email: string;
}

export async function hashPassword(password: string): Promise<string> {
    return Bun.password.hash(password);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return Bun.password.verify(password, hash);
}

export function generateToken(payload: JWTPayload): string {
    // Create a simple token with expiration
    const expiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days
    const tokenData = {
        ...payload,
        exp: expiresAt,
        secret: JWT_SECRET
    };
    return Buffer.from(JSON.stringify(tokenData)).toString('base64');
}

export function verifyToken(token: string): JWTPayload | null {
    try {
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString());

        // Check expiration
        if (decoded.exp < Date.now()) {
            return null;
        }

        // Check secret
        if (decoded.secret !== JWT_SECRET) {
            return null;
        }

        return {
            userId: decoded.userId,
            email: decoded.email
        };
    } catch (error) {
        return null;
    }
}

export function extractTokenFromHeader(authHeader: string | null): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.substring(7);
}
