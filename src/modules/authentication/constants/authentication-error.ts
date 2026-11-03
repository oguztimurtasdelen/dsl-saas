export const AuthenticationErrors = {
    // Authentication Errors
    EMAIL_TAKEN: {
        code: 'EMAIL_TAKEN',
        message: 'E-mail is already registered'
    },

    INVALID_CREDENTIALS: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password'
    },

    EMAIL_NOT_VERIFIED: {
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Email address has not been verified'
    },

    UNAUTHORIZED: { code: 'UNAUTHORIZED', message: 'Authentication is required or the session is invalid' },
    USER_INACTIVE: { code: 'USER_INACTIVE', message: 'User account is inactive' },
    SESSION_USER_NOT_FOUND: { code: 'SESSION_USER_NOT_FOUND', message: 'The user associated with this session no longer exists' },

    // Token Errors
    NO_TOKEN: { code: 'NO_TOKEN', message: 'Authentication token is required' },
    ACCESS_TOKEN_EXPIRED: { code: 'ACCESS_TOKEN_EXPIRED', message: 'Access token has expired' },
    INVALID_ACCESS_TOKEN: { code: 'INVALID_ACCESS_TOKEN', message: 'Access token is invalid' },
    TOKEN_EXPIRED: { code: 'TOKEN_EXPIRED', message: 'Profile completion token has expired' },
    INVALID_TOKEN: { code: 'INVALID_TOKEN', message: 'Profile completion token is invalid' },
    REFRESH_TOKEN_MISSING: { code: 'REFRESH_TOKEN_MISSING', message: 'Refresh token is required' },
    REFRESH_TOKEN_EXPIRED: { code: 'REFRESH_TOKEN_EXPIRED', message: 'Refresh token has expired' },
    INVALID_REFRESH_TOKEN: { code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token is invalid' },
    ACCESS_TOKEN_SECRET_MISSING: { code: 'ACCESS_TOKEN_SECRET_MISSING', message: 'Access token signing key is not configured' },

}
