'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Combos', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      UserId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'cascade',
        onDelete: 'cascade'
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false
      },
      townHall: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      mode: {
        type: Sequelize.STRING,
        allowNull: false
      },
      baseType: {
        type: Sequelize.STRING,
        allowNull: false
      },
      army: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: []
      },
      spells: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: []
      },
      heroSetup: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: []
      },
      steps: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: []
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Combos');
  }
};