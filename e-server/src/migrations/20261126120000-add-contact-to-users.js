import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [tables] = await queryInterface.sequelize.query(
      `SELECT EXISTS (
         SELECT 1
         FROM information_schema.tables
         WHERE table_schema = 'public' AND table_name = 'users'
       ) AS users_exists`,
      { transaction }
    )

    if (!tables[0].users_exists) return

    const columns = await queryInterface.describeTable('users', { transaction })
    if (columns.contact) return

    await queryInterface.addColumn(
      'users',
      'contact',
      {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      { transaction }
    )
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [tables] = await queryInterface.sequelize.query(
      `SELECT EXISTS (
         SELECT 1
         FROM information_schema.tables
         WHERE table_schema = 'public' AND table_name = 'users'
       ) AS users_exists`,
      { transaction }
    )

    if (!tables[0].users_exists) return

    const columns = await queryInterface.describeTable('users', { transaction })
    if (!columns.contact) return

    await queryInterface.removeColumn('users', 'contact', { transaction })
  })
}