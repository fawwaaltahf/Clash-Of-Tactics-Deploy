const { Combo } = require('../models');

class ComboController {
  static async findAll(req, res, next) {
    try {
      const combos = await Combo.findAll({
        where: { UserId: req.user.id },
        order: [['createdAt', 'DESC']]
      });
      res.status(200).json(combos);
    } catch (error) {
      next(error);
    }
  }

  static async findOne(req, res, next) {
    try {
      const combo = await Combo.findByPk(req.params.id);
      if (!combo) throw { name: 'NotFound' };
      if (combo.UserId !== req.user.id) throw { name: 'Forbidden' };
      res.status(200).json(combo);
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const { title, townHall, mode, baseType, army, spells, steps } = req.body;
      const heroSetup = Array.isArray(req.body.heroSetup) ? req.body.heroSetup : [];
      const combo = await Combo.create({
        UserId: req.user.id, title, townHall, mode, baseType, army, spells, heroSetup, steps
      });
      res.status(201).json(combo);
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const { title, townHall, mode, baseType, army, spells, steps } = req.body;
      const heroSetup = req.body.heroSetup == null ? req.combo.heroSetup || [] : req.body.heroSetup;
      await req.combo.update({ title, townHall, mode, baseType, army, spells, heroSetup, steps });
      res.status(200).json(req.combo);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      await req.combo.destroy();
      res.status(200).json({ message: 'Combo deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ComboController;
