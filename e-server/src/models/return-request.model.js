import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ReturnRequest = sequelize.define(
  'ReturnRequest',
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
    status: {
      type: DataTypes.ENUM(
        'requested',
        'approved',
        'rejected',
        'received',
        'completed',
        'cancelled'
      ),
      allowNull: false,
      defaultValue: 'requested',
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'return_requests',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['orderId'], name: 'return_requests_order_id_idx' }],
  }
)
