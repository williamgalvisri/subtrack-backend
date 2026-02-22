import { vi } from 'vitest';

vi.mock('@clerk/express', () => {
    return {
        getAuth: vi.fn().mockReturnValue({ userId: 'clerk_fake_123' }),
        requireAuth: vi.fn((req, res, next) => next())
    };
});
