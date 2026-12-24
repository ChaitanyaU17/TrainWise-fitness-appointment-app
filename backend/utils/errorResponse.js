const NETWORK_ERROR_CODES = new Set([
    'ENOTFOUND',
    'EAI_AGAIN',
    'ENETUNREACH',
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
]);

export const isNetworkError = (error) => {
    if (!error) return false;
    const code = error.code || error.cause?.code || '';
    const name = error.name || '';
    const msg = (error.message || '').toLowerCase();

    return (
        NETWORK_ERROR_CODES.has(code) ||
        name === 'MongoNetworkError' ||
        name === 'MongoServerSelectionError' ||
        msg.includes('enotfound') ||
        msg.includes('eai_again') ||
        msg.includes('enetunreach') ||
        msg.includes('server selection timed out') ||
        msg.includes('topology is closed')
    );
};

export const sendErrorResponse = (res, error, statusCode = 200) => {
    console.log(error);
    if (isNetworkError(error)) {
        return res.status(503).json({
            success: false,
            offline: true,
            message: 'Network connection unavailable. Please check your internet.',
        });
    }
    return res.status(statusCode).json({
        success: false,
        message: error.message,
    });
};
