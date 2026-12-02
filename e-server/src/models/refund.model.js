import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Refund = sequelize.define(
  'Refund',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    paymentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    returnRequestId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    providerRefundId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: { name: 'refunds_provider_refund_id_unique' },
    },
    status: {
      type: DataTypes.ENUM('pending', 'succeeded', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    refundedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'refunds',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['paymentId'], name: 'refunds_payment_id_idx' },
      { fields: ['returnRequestId'], name: 'refunds_return_request_id_idx' },
    ],
  }
)
