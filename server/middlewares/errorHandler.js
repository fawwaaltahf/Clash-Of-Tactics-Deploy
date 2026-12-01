const errorHandler = (err, req, res, next) => {
  console.log(err)
  let status = 500;
  let message = 'Internal Server Error';

  if (['SequelizeValidationError', 'SequelizeUniqueConstraintError', 'SequelizeDatabaseError', 'SequelizeForeignKeyConstraintError', 'BadRequest'].includes(err.name)) {
    status = 400;
    message = err.errors && err.errors[0] ? err.errors[0].message : (err.message || 'Invalid input');
  } else if (['Unauthorized', 'JsonWebTokenError', 'TokenExpiredError', 'LoginError'].includes(err.name)) {
    status = 401;
    message = err.message || 'Please login first';
  } else if (err.name === 'Forbidden') {
    status = 403;
    message = err.message || 'You do not have access';
  } else if (err.name === 'NotFound') {
    status = 404;
    message = err.message || 'Data not found';
  }

  res.status(status).json({ message });
};

module.exports = errorHandler;
