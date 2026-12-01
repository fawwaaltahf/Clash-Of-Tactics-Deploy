'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Combo extends Model {
    static associate(models) {
      Combo.belongsTo(models.User, { foreignKey: 'UserId' });
    }
  }

  Combo.init({
    UserId: DataTypes.INTEGER,
    title: DataTypes.STRING,
    townHall: DataTypes.INTEGER,
    mode: DataTypes.STRING,
    baseType: DataTypes.STRING,
    army: DataTypes.JSONB,
    spells: DataTypes.JSONB,
    heroSetup: DataTypes.JSONB,
    steps: DataTypes.JSONB
  }, {
    sequelize,
    modelName: 'Combo'
  });

  return Combo;
};
