import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const OrderItem = sequelize.define(
  'OrderItem',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    productVariantId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    variantSku: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    variantAttributes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    productName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    unitPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
  },
  {
    tableName: 'order_items',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['orderId'] },
      { fields: ['productVariantId'], name: 'order_items_product_variant_id_idx' },
    ],
  }
)
