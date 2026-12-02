export const wrapAsync = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

export const asyncHandler = wrapAsync;

export default wrapAsync;
