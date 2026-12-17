import { sequelize } from '../config/db.js'
import { User } from './user.model.js'
import { Category } from './category.model.js'
import { Product } from './product.model.js'
import { ProductVariant } from './product-variant.model.js'
import { CartItem } from './cart-item.model.js'
import { Order } from './order.model.js'
import { OrderItem } from './order-item.model.js'
import { Payment } from './payment.model.js'
import { Refund } from './refund.model.js'
import { ReturnRequest } from './return-request.model.js'
import { ReturnItem } from './return-item.model.js'
import { RefreshToken } from './refresh-token.model.js'
import { GuestSession } from './guest-session.model.js'
import { Conversation } from './conversation.model.js'
import { Message } from './message.model.js'

User.hasMany(CartItem, {
  foreignKey: 'userId',
  as: 'cartItems',
  onDelete: 'CASCADE',
})
CartItem.belongsTo(User, { foreignKey: 'userId', as: 'user' })

GuestSession.hasMany(CartItem, {
  foreignKey: 'guestSessionId',
  as: 'cartItems',
  onDelete: 'CASCADE',
})
CartItem.belongsTo(GuestSession, {
  foreignKey: 'guestSessionId',
  as: 'guestSession',
})

Category.hasMany(Category, {
  foreignKey: 'parentId',
  as: 'children',
  onDelete: 'SET NULL',
})
Category.belongsTo(Category, { foreignKey: 'parentId', as: 'parent' })

Category.hasMany(Product, {
  foreignKey: 'categoryId',
  as: 'products',
  onDelete: 'RESTRICT',
})
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' })

Product.hasMany(ProductVariant, {
  foreignKey: 'productId',
  as: 'variants',
  onDelete: 'CASCADE',
})
ProductVariant.belongsTo(Product, { foreignKey: 'productId', as: 'product' })

ProductVariant.hasMany(CartItem, {
  foreignKey: 'productVariantId',
  as: 'cartItems',
  onDelete: 'CASCADE',
})
CartItem.belongsTo(ProductVariant, {
  foreignKey: 'productVariantId',
  as: 'variant',
})

User.hasMany(Order, {
  foreignKey: 'userId',
  as: 'orders',
  onDelete: 'RESTRICT',
})
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' })

Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items',
  onDelete: 'RESTRICT',
})
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' })

ProductVariant.hasMany(OrderItem, {
  foreignKey: 'productVariantId',
  as: 'orderItems',
  onDelete: 'SET NULL',
})
OrderItem.belongsTo(ProductVariant, {
  foreignKey: 'productVariantId',
  as: 'variant',
})

Order.hasMany(Payment, {
  foreignKey: 'orderId',
  as: 'payments',
  onDelete: 'RESTRICT',
})
Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' })

Payment.hasMany(Refund, {
  foreignKey: 'paymentId',
  as: 'refunds',
  onDelete: 'RESTRICT',
})
Refund.belongsTo(Payment, { foreignKey: 'paymentId', as: 'payment' })

Order.hasMany(ReturnRequest, {
  foreignKey: 'orderId',
  as: 'returnRequests',
  onDelete: 'RESTRICT',
})
ReturnRequest.belongsTo(Order, { foreignKey: 'orderId', as: 'order' })

ReturnRequest.hasMany(ReturnItem, {
  foreignKey: 'returnRequestId',
  as: 'items',
  onDelete: 'RESTRICT',
})
ReturnItem.belongsTo(ReturnRequest, {
  foreignKey: 'returnRequestId',
  as: 'returnRequest',
})

OrderItem.hasMany(ReturnItem, {
  foreignKey: 'orderItemId',
  as: 'returnItems',
  onDelete: 'RESTRICT',
})
ReturnItem.belongsTo(OrderItem, { foreignKey: 'orderItemId', as: 'orderItem' })

ReturnRequest.hasMany(Refund, {
  foreignKey: 'returnRequestId',
  as: 'refunds',
  onDelete: 'SET NULL',
})
Refund.belongsTo(ReturnRequest, {
  foreignKey: 'returnRequestId',
  as: 'returnRequest',
})

User.hasMany(RefreshToken, {
  foreignKey: 'userId',
  as: 'refreshTokens',
  onDelete: 'CASCADE',
})
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })

User.hasMany(Conversation, {
  foreignKey: 'userId',
  as: 'aiConversations',
  onDelete: 'CASCADE',
})
Conversation.belongsTo(User, { foreignKey: 'userId', as: 'user' })

GuestSession.hasMany(Conversation, {
  foreignKey: 'guestSessionId',
  as: 'aiConversations',
  onDelete: 'CASCADE',
})
Conversation.belongsTo(GuestSession, {
  foreignKey: 'guestSessionId',
  as: 'guestSession',
})

Conversation.hasMany(Message, {
  foreignKey: 'conversationId',
  as: 'messages',
  onDelete: 'CASCADE',
})
Message.belongsTo(Conversation, {
  foreignKey: 'conversationId',
  as: 'conversation',
})

export {
  sequelize,
  User,
  Category,
  Product,
  ProductVariant,
  CartItem,
  Order,
  OrderItem,
  Payment,
  Refund,
  ReturnRequest,
  ReturnItem,
  RefreshToken,
  GuestSession,
  Conversation,
  Message,
}
