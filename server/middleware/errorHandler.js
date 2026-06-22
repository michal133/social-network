const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'ערך כבר קיים במערכת' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'מזהה לא תקין' });
  }

  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'שגיאת שרת פנימית',
  });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { errorHandler, asyncHandler };
