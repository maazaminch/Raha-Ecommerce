import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'refresh_tokens',
      'family_id',
      { type: DataTypes.UUID, allowNull: false },
      { transaction }
    )
    await queryInterface.addIndex('refresh_tokens', ['family_id'], { transaction })
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.removeIndex('refresh_tokens', ['family_id'], { transaction })
    await queryInterface.removeColumn('refresh_tokens', 'family_id', { transaction })
  })
}