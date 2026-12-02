import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const GuestSession = sequelize.define(
  'GuestSession',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: { name: 'guest_sessions_token_hash_unique' },
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    tableName: 'guest_sessions',
    timestamps: true,
    underscored: true,
    indexes: [{ fields: ['expiresAt'], name: 'guest_sessions_expires_at_idx' }],
  }
)
