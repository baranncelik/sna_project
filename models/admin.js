const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../utility/database");

const Admins = sequelize.define("admins", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true 
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },

}, { timestamps: false });

module.exports = Admins;