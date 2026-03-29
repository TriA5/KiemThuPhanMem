"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
    class Follower extends Model {
        static associate(models) {
            // User who follows
            Follower.belongsTo(models.User, {
                foreignKey: "follower_id",
                targetKey: "id",
                as: "follower",
            });
            // User being followed
            Follower.belongsTo(models.User, {
                foreignKey: "following_id",
                targetKey: "id",
                as: "following",
            });
        }
    }

    Follower.init(
        {
            follower_id: DataTypes.INTEGER,
            following_id: DataTypes.INTEGER,
        },
        {
            sequelize,
            modelName: "Follower",
        }
    );
    return Follower;
};

