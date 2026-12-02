import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'guest_sessions',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        token_hash: {
          type: DataTypes.STRING(64),
          allowNull: false,
        },
        expires_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      { transaction }
    )
    await queryInterface.addIndex('guest_sessions', ['token_hash'], {
      unique: true,
      name: 'guest_sessions_token_hash_unique',
      transaction,
    })
    await queryInterface.addIndex('guest_sessions', ['expires_at'], {
      name: 'guest_sessions_expires_at_idx',
      transaction,
    })

    await queryInterface.addColumn(
      'cart_items',
      'guest_session_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'guest_sessions',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      'ALTER TABLE "cart_items" ALTER COLUMN "user_id" DROP NOT NULL',
      { transaction }
    )
    await queryInterface.removeIndex(
      'cart_items',
      'cart_items_user_variant_unique',
      { transaction }
    )
    await queryInterface.sequelize.query(
      `ALTER TABLE "cart_items"
       ADD CONSTRAINT "cart_items_exactly_one_owner_check"
       CHECK ((user_id IS NOT NULL) <> (guest_session_id IS NOT NULL))`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      `CREATE UNIQUE INDEX "cart_items_user_variant_unique"
       ON "cart_items" ("user_id", "product_variant_id")
       WHERE "user_id" IS NOT NULL`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      `CREATE UNIQUE INDEX "cart_items_guest_variant_unique"
       ON "cart_items" ("guest_session_id", "product_variant_id")
       WHERE "guest_session_id" IS NOT NULL`,
      { transaction }
    )
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [guestItems] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM cart_items WHERE guest_session_id IS NOT NULL',
      { transaction }
    )
    const [guestSessions] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM guest_sessions',
      { transaction }
    )

    if (
      Number(guestItems[0].count) > 0 ||
      Number(guestSessions[0].count) > 0
    ) {
      throw new Error(
        'Cannot remove guest cart schema while guest sessions or cart items exist'
      )
    }

    await queryInterface.sequelize.query(
      `ALTER TABLE "cart_items"
       DROP CONSTRAINT "cart_items_exactly_one_owner_check"`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      'DROP INDEX "cart_items_user_variant_unique"',
      { transaction }
    )
    await queryInterface.sequelize.query(
      'DROP INDEX "cart_items_guest_variant_unique"',
      { transaction }
    )
    await queryInterface.removeColumn('cart_items', 'guest_session_id', {
      transaction,
    })
    await queryInterface.sequelize.query(
      'ALTER TABLE "cart_items" ALTER COLUMN "user_id" SET NOT NULL',
      { transaction }
    )
    await queryInterface.dropTable('guest_sessions', { transaction })
    await queryInterface.addIndex(
      'cart_items',
      ['user_id', 'product_variant_id'],
      {
        unique: true,
        name: 'cart_items_user_variant_unique',
        transaction,
      }
    )
  })
}
