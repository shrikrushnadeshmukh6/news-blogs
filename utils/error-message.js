const createErrorMessage = (message, status = 500) => {
  const error = new Error(message);
  error.status = status;
  return next(error);
};

module.exports = createErrorMessage;
