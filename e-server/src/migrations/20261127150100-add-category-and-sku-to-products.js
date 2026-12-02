import { randomUUID } from 'node:crypto'
import { DataTypes } from 'sequelize'

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100) || 'category'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'products',
      'category_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'products',
      'sku',
      {
        type: DataTypes.STRING(64),
        allowNull: true,
      },
      { transaction }
    )

    const [products] = await queryInterface.sequelize.query(
      'SELECT id, category FROM products ORDER BY id',
      { transaction }
    )
    const categoryGroups = new Map()

    for (const product of products) {
      const name = typeof product.category === 'string' ? product.category.trim() : ''
      const key = name.toLowerCase() || 'uncategorized'
      const group = categoryGroups.get(key) ?? {
        name: name || 'Uncategorized',
        productIds: [],
      }
      group.productIds.push(product.id)
      categoryGroups.set(key, group)
    }

    const usedSlugs = new Set()
    for (const group of categoryGroups.values()) {
      const baseSlug = slugify(group.name)
      let slug = baseSlug
      let suffix = 2
      while (usedSlugs.has(slug)) {
        const suffixText = `-${suffix++}`
        slug = `${baseSlug.slice(0, 120 - suffixText.length)}${suffixText}`
      }
      usedSlugs.add(slug)

      const categoryId = randomUUID()
      const now = new Date()
      await queryInterface.bulkInsert(
        'categories',
        [
          {
            id: categoryId,
            name: group.name,
            slug,
            is_active: true,
            created_at: now,
            updated_at: now,
          },
        ],
        { transaction }
      )
      await queryInterface.bulkUpdate(
        'products',
        { category_id: categoryId },
        { id: group.productIds },
        { transaction }
      )
    }

    await queryInterface.sequelize.query(
      "UPDATE products SET sku = 'LEGACY-' || UPPER(REPLACE(id::text, '-', '')) WHERE sku IS NULL",
      { transaction }
    )

    await queryInterface.removeIndex('products', 'products_category_idx', {
      transaction,
    })
    await queryInterface.removeColumn('products', 'category', { transaction })
    await queryInterface.changeColumn(
      'products',
      'category_id',
      {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'categories',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      { transaction }
    )
    await queryInterface.changeColumn(
      'products',
      'sku',
      {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      { transaction }
    )
    await queryInterface.addIndex('products', ['category_id'], {
      name: 'products_category_id_idx',
      transaction,
    })
    await queryInterface.addIndex('products', ['sku'], {
      name: 'products_sku_unique_idx',
      unique: true,
      transaction,
    })
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      'products',
      'category',
      {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      'UPDATE products AS product SET category = category.name FROM categories AS category WHERE product.category_id = category.id',
      { transaction }
    )

    await queryInterface.removeIndex('products', 'products_sku_unique_idx', {
      transaction,
    })
    await queryInterface.removeIndex('products', 'products_category_id_idx', {
      transaction,
    })
    await queryInterface.removeColumn('products', 'sku', { transaction })
    await queryInterface.removeColumn('products', 'category_id', { transaction })
    await queryInterface.addIndex('products', ['category'], {
      name: 'products_category_idx',
      transaction,
    })
  })
}
