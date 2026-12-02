import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ReturnItem = sequelize.define(
  'ReturnItem',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    returnRequestId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    orderItemId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    restocked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'return_items',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['returnRequestId', 'orderItemId'],
        name: 'return_items_request_order_item_unique',
      },
      { fields: ['orderItemId'], name: 'return_items_order_item_id_idx' },
    ],
  }
)
