// Wraps an async route handler / middleware so a rejected promise is forwarded
// to Express's error handler (Express 4 does not do this automatically).
export const ah =
  (fn) =>
  (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
