import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Category = sequelize.define(
  'Category',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: { name: 'categories_slug_unique_idx' },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'categories',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['parentId'], name: 'categories_parent_id_idx' },
      { fields: ['isActive'], name: 'categories_is_active_idx' },
    ],
  }
)
