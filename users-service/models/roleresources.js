'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class RoleResources extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  RoleResources.init({
    idRole: DataTypes.STRING,
    idResource: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'RoleResources',
  });
  return RoleResources;
};