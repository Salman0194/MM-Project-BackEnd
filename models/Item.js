const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Brand = require("./Brand");
const Category = require("./Category");

const Item = sequelize.define(
  "Item",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    image: {
      type: DataTypes.STRING, // store filename
      allowNull: false,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    sku: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    brandId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

/*
  🔗 Associations
*/

// Brand relationship
Brand.hasMany(Item, {
  foreignKey: "brandId",
  onDelete: "CASCADE",
});

Item.belongsTo(Brand, {
  foreignKey: "brandId",
});

// Category relationship
Category.hasMany(Item, {
  foreignKey: "categoryId",
  onDelete: "CASCADE",
});

Item.belongsTo(Category, {
  foreignKey: "categoryId",
});

module.exports = Item;
