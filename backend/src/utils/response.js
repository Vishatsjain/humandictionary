/**
 * API Response utilities
 */

export const successResponse = (data, message = 'Success', meta = {}) => {
  return {
    success: true,
    message,
    data,
    meta,
  };
};

export const errorResponse = (message, code = 'ERROR', details = null) => {
  return {
    success: false,
    error: code,
    message,
    ...(details && { details }),
  };
};

export const paginationMeta = (page, limit, total) => {
  return {
    page: parseInt(page),
    limit: parseInt(limit),
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  };
};

/**
 * Error handler for Fastify
 */
export const errorHandler = (error, request, reply) => {
  console.error('Error:', error);

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    return reply.status(400).send(
      errorResponse('Validation failed', 'VALIDATION_ERROR', error.errors)
    );
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    return reply.status(409).send(
      errorResponse('Resource already exists', 'DUPLICATE_ERROR', error.keyValue)
    );
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return reply.status(401).send(
      errorResponse('Authentication failed', 'AUTH_ERROR', error.message)
    );
  }

  // Default error
  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send(
    errorResponse(
      error.message || 'Internal server error',
      error.code || 'SERVER_ERROR'
    )
  );
};

/**
 * Async handler wrapper
 */
export const asyncHandler = (fn) => {
  return async (request, reply) => {
    try {
      await fn(request, reply);
    } catch (error) {
      errorHandler(error, request, reply);
    }
  };
};

export default {
  successResponse,
  errorResponse,
  paginationMeta,
  errorHandler,
  asyncHandler,
};
