const { Sequelize , DataTypes} = require("sequelize");
const sequelize = require("../utility/database");

const Connections = sequelize.define("connections", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    source_student_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    target_name_text: {
        type: DataTypes.STRING,
        allowNull: false
    },
    target_class_year: {
        type: DataTypes.STRING, 
        allowNull: false
    },
    target_department: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, { timestamps: false });

module.exports = Connections;