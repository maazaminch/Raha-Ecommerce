import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ProductVariant = sequelize.define(
  'ProductVariant',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    sku: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: { name: 'product_variants_sku_unique_idx' },
      validate: {
        notEmpty: true,
        len: [2, 64],
      },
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
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    variantAttributes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'product_variants',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['productId'], name: 'product_variants_product_id_idx' },
    ],
  }
)
