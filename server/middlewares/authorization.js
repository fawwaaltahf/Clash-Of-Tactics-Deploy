const { Combo } = require('../models');

const authorization = async (req, res, next) => {
  try {
    const combo = await Combo.findByPk(req.params.id);
    if (!combo) throw { name: 'NotFound' };
    if (combo.UserId !== req.user.id) throw { name: 'Forbidden' };
    req.combo = combo;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authorization;
