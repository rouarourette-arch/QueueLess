export const errorMiddleware = (err, req, res, next) => {
  console.error('Error stack:', err.stack);

  const isMalformedJson = err instanceof SyntaxError && err.status === 400 && 'body' in err;
  const statusCode = isMalformedJson ? 400 : err.statusCode || 500;
  const message = isMalformedJson ? 'Malformed JSON request body.' : 'Internal Server Error';

  return res.status(statusCode).json({
    success: false,
    message
  });
};
