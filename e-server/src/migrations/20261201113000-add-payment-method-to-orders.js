import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [orders] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM orders',
      { transaction }
    )

    if (Number(orders[0].count) > 0) {
      throw new Error(
        'Cannot require payment_method while orders exist; assign a method to existing orders first'
      )
    }

    await queryInterface.addColumn(
      'orders',
      'payment_method',
      {
        type: DataTypes.STRING(32),
        allowNull: false,
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `ALTER TABLE "orders"
       ADD CONSTRAINT "orders_payment_method_check"
       CHECK (payment_method = 'cash_on_delivery')`,
      { transaction }
    )
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [orders] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM orders',
      { transaction }
    )

    if (Number(orders[0].count) > 0) {
      throw new Error(
        'Cannot remove payment_method while orders exist'
      )
    }

    await queryInterface.sequelize.query(
      `ALTER TABLE "orders"
       DROP CONSTRAINT "orders_payment_method_check"`,
      { transaction }
    )
    await queryInterface.removeColumn('orders', 'payment_method', {
      transaction,
    })
  })
}
