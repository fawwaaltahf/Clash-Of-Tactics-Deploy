'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Combo extends Model {
    static associate(models) {
      Combo.belongsTo(models.User, { foreignKey: 'UserId' });
    }
  }

  Combo.init({
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'UserId is required' },
        isInt: { msg: 'UserId must be an integer' }
      }
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Title is required' },
        notEmpty: { msg: 'Title cannot be empty' }
      }
    },
    townHall: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Town Hall is required' },
        isInt: { msg: 'Town Hall must be an integer' },
        min: {
          args: [1],
          msg: 'Town Hall must be at least 1'
        },
        max: {
          args: [18],
          msg: 'Town Hall cannot exceed 19'
        }
      }
    },
    mode: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Mode is required' },
        notEmpty: { msg: 'Mode cannot be empty' }
      }
    },
    baseType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Base type is required' },
        notEmpty: { msg: 'Base type cannot be empty' }
      }
    },
    army: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        notNull: { msg: 'Army composition is required' },
        isNotEmptyArray(value) {
          if (!Array.isArray(value) || value.length === 0) {
            throw new Error('Army must be a non-empty array');
          }
        }
      }
    },
    spells: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        notNull: { msg: 'Spells composition is required' },
        isArrayValue(value) {
          if (!Array.isArray(value)) {
            throw new Error('Spells must be an array');
          }
        }
      }
    },
    heroSetup: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        notNull: { msg: 'Hero setup is required' },
        isValidHeroSetup(value) {
          if (value === null || typeof value !== 'object') {
            throw new Error('Hero setup must be a valid array or object');
          }
          if (!Array.isArray(value) && Object.keys(value).length === 0) {
            throw new Error('Hero setup cannot be empty');
          }
        }
      }
    },
    steps: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        notNull: { msg: 'Attack steps are required' },
        isNotEmptyArray(value) {
          if (!Array.isArray(value) || value.length === 0) {
            throw new Error('Steps must be a non-empty array');
          }
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Combo'
  });

  return Combo;
};
