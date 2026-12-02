import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'orders',
      'customer_name',
      {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'customer_email',
      {
        type: DataTypes.STRING(254),
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'customer_contact',
      {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      'ALTER TABLE "orders" ALTER COLUMN "user_id" DROP NOT NULL',
      { transaction }
    )
    await queryInterface.sequelize.query(
      `ALTER TABLE "orders"
       ADD CONSTRAINT "orders_customer_details_check"
       CHECK (
         customer_name IS NOT NULL AND length(trim(customer_name)) > 0 AND
         customer_email IS NOT NULL AND length(trim(customer_email)) > 0 AND
         customer_contact IS NOT NULL AND length(trim(customer_contact)) > 0
       ) NOT VALID`,
      { transaction }
    )
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [guestOrders] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM orders WHERE user_id IS NULL',
      { transaction }
    )

    if (Number(guestOrders[0].count) > 0) {
      throw new Error(
        'Cannot remove guest order support while guest orders exist'
      )
    }

    await queryInterface.sequelize.query(
      `ALTER TABLE "orders"
       DROP CONSTRAINT "orders_customer_details_check"`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      'ALTER TABLE "orders" ALTER COLUMN "user_id" SET NOT NULL',
      { transaction }
    )
    await queryInterface.removeColumn('orders', 'customer_contact', {
      transaction,
    })
    await queryInterface.removeColumn('orders', 'customer_email', {
      transaction,
    })
    await queryInterface.removeColumn('orders', 'customer_name', {
      transaction,
    })
  })
}
