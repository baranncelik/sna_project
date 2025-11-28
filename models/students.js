const { Sequelize , DataTypes} = require("sequelize");
const sequelize = require("../utility/database");
const { timeStamp } = require("console");

const Students = sequelize.define("students",{
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        allowNull : false,
        autoIncrement : true,
    },
    name : {
        type : DataTypes.STRING,
        allowNull : false
    },

    surname : {
        type : DataTypes.STRING,
        allowNull : false
    },
    class_year : {
        type : DataTypes.STRING,
        allowNull : false
    },
    department : {
        type : DataTypes.STRING,
        allowNull : false
    }

},{timestamps : false})

module.exports = Students;