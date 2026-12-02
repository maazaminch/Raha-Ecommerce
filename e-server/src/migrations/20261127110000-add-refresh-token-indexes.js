const migrationIndexes = [
  { field: 'user_id', name: 'refresh_tokens_user_id_migration_idx' },
  { field: 'family_id', name: 'refresh_tokens_family_id_migration_idx' },
]

const hasIndexForField = (indexes, fieldName) =>
  indexes.some((index) =>
    index.fields.some(
      (field) =>
        (field.attribute ?? field.name ?? field.columnName) === fieldName
    )
  )

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    let indexes = await queryInterface.showIndex('refresh_tokens', { transaction })

    for (const { field, name } of migrationIndexes) {
      if (!hasIndexForField(indexes, field)) {
        await queryInterface.addIndex('refresh_tokens', [field], {
          name,
          transaction,
        })
        indexes = await queryInterface.showIndex('refresh_tokens', { transaction })
      }
    }
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const indexes = await queryInterface.showIndex('refresh_tokens', { transaction })

    for (const { name } of migrationIndexes) {
      if (indexes.some((index) => index.name === name)) {
        await queryInterface.removeIndex('refresh_tokens', name, { transaction })
      }
    }
  })
}