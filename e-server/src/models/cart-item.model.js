import { DataTypes, Op } from 'sequelize'
import { sequelize } from '../config/db.js'

export const CartItem = sequelize.define(
  'CartItem',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    guestSessionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    productVariantId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
      },
    },
  },
  {
    tableName: 'cart_items',
    timestamps: true,
    underscored: true,
    validate: {
      hasExactlyOneOwner() {
        const hasUser = this.userId !== null && this.userId !== undefined
        const hasGuestSession =
          this.guestSessionId !== null && this.guestSessionId !== undefined
        if (hasUser === hasGuestSession) {
          throw new Error('Cart item must belong to exactly one owner')
        }
      },
    },
    indexes: [
      {
        unique: true,
        fields: ['userId', 'productVariantId'],
        name: 'cart_items_user_variant_unique',
        where: { userId: { [Op.ne]: null } },
      },
      {
        unique: true,
        fields: ['guestSessionId', 'productVariantId'],
        name: 'cart_items_guest_variant_unique',
        where: { guestSessionId: { [Op.ne]: null } },
      },
      { fields: ['productVariantId'], name: 'cart_items_product_variant_id_idx' },
    ],
  }
)
