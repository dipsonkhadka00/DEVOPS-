// Express knows this is an error handler because it has 4 parameters (err, req, res, next).
// Any error thrown inside a controller (thanks to express-async-handler) ends up here.
export const errorMiddleware = (err, req, res, next) => {
  // if the controller already set a status (400, 403, 404 ...) keep it, otherwise use 500
  let status = res.statusCode === 200 ? 500 : res.statusCode;

  // mongoose validation problems (a required field is missing) are the user's mistake -> 400
  if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
  }

  res.status(status).json({
    success: false,
    message: err.message,
  });
};
