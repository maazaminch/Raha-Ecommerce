export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [duplicates] = await queryInterface.sequelize.query(
      `SELECT contact
       FROM users
       WHERE contact IS NOT NULL
       GROUP BY contact
       HAVING COUNT(*) > 1
       LIMIT 1`,
      { transaction }
    )

    if (duplicates.length > 0) {
      throw new Error(
        'Cannot add unique contact index: duplicate contact values exist'
      )
    }

    await queryInterface.addIndex('users', ['contact'], {
      unique: true,
      name: 'users_contact_unique_idx',
      transaction,
    })
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.removeIndex(
      'users',
      'users_contact_unique_idx',
      { transaction }
    )
  })
}
