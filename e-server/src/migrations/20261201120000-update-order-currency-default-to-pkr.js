import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.changeColumn(
      'orders',
      'currency',
      {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'PKR',
      },
      { transaction }
    )
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.changeColumn(
      'orders',
      'currency',
      {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'USD',
      },
      { transaction }
    )
  })
}
