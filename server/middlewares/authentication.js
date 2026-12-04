const { verifyToken } = require('../helpers/jwt');
const { User } = require('../models');

const authentication = async (req, res, next) => {
  try {
    const { authorization } = req.headers;
    if (!authorization) throw { name: 'Unauthorized' };

    const accessToken = authorization.split(' ')[1];
    const payload = verifyToken(accessToken);
    const user = await User.findByPk(payload.id);
    if (!user) throw { name: 'Unauthorized' };

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authentication;
