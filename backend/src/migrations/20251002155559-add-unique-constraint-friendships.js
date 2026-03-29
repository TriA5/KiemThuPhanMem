'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Add unique constraint to prevent duplicate friendships
    await queryInterface.addIndex('Friendships', ['user_id_1', 'user_id_2'], {
      unique: true,
      name: 'unique_friendship_users'
    });
  },

  async down (queryInterface, Sequelize) {
    // Remove the unique constraint
    await queryInterface.removeIndex('Friendships', 'unique_friendship_users');
  }
};
