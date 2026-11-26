// Small helper so we do not repeat these two lines everywhere.
// It sets the status code and throws, the errorMiddleware then sends the JSON.
const throwError = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

export default throwError;
