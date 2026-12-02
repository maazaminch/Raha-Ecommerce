import { randomUUID } from 'node:crypto'
import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      'product_variants',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        product_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'products',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        sku: {
          type: DataTypes.STRING(64),
          allowNull: false,
        },
        price: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        stock: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        variant_attributes: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {},
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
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
    await queryInterface.addIndex('product_variants', ['product_id'], {
      name: 'product_variants_product_id_idx',
      transaction,
    })
    await queryInterface.addIndex('product_variants', ['sku'], {
      unique: true,
      name: 'product_variants_sku_unique_idx',
      transaction,
    })

    const [products] = await queryInterface.sequelize.query(
      'SELECT id, sku, price, stock, is_active, created_at, updated_at FROM products',
      { transaction }
    )
    if (products.length > 0) {
      await queryInterface.bulkInsert(
        'product_variants',
        products.map((product) => ({
          id: randomUUID(),
          product_id: product.id,
          sku: product.sku,
          price: product.price,
          stock: product.stock,
          variant_attributes: {},
          is_active: product.is_active,
          created_at: product.created_at,
          updated_at: product.updated_at,
        })),
        { transaction }
      )
    }

    await queryInterface.removeIndex(
      'cart_items',
      'cart_items_user_product_unique',
      { transaction }
    )
    await queryInterface.addColumn(
      'cart_items',
      'product_variant_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'product_variants',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE cart_items AS cart
       SET product_variant_id = variant.id
       FROM product_variants AS variant
       WHERE variant.product_id = cart.product_id`,
      { transaction }
    )
    await queryInterface.changeColumn(
      'cart_items',
      'product_variant_id',
      {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'product_variants',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      { transaction }
    )
    await queryInterface.removeColumn('cart_items', 'product_id', { transaction })
    await queryInterface.addIndex(
      'cart_items',
      ['user_id', 'product_variant_id'],
      {
        unique: true,
        name: 'cart_items_user_variant_unique',
        transaction,
      }
    )
    await queryInterface.addIndex(
      'cart_items',
      ['product_variant_id'],
      {
        name: 'cart_items_product_variant_id_idx',
        transaction,
      }
    )

    await queryInterface.addColumn(
      'order_items',
      'product_variant_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'product_variants',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'order_items',
      'variant_sku',
      {
        type: DataTypes.STRING(64),
        allowNull: true,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'order_items',
      'variant_attributes',
      {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE order_items AS order_item
       SET product_variant_id = variant.id,
           variant_sku = variant.sku,
           variant_attributes = variant.variant_attributes
       FROM product_variants AS variant
       WHERE variant.product_id = order_item.product_id`,
      { transaction }
    )
    await queryInterface.removeConstraint(
      'order_items',
      'order_items_order_id_fkey',
      { transaction }
    )
    await queryInterface.addConstraint('order_items', {
      fields: ['order_id'],
      type: 'foreign key',
      name: 'order_items_order_id_fkey',
      references: { table: 'orders', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
      transaction,
    })
    await queryInterface.removeColumn('order_items', 'product_id', { transaction })
    await queryInterface.addIndex(
      'order_items',
      ['product_variant_id'],
      {
        name: 'order_items_product_variant_id_idx',
        transaction,
      }
    )

    await queryInterface.addColumn(
      'products',
      'images',
      {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE products
       SET images = CASE
         WHEN NULLIF(BTRIM(image_url), '') IS NOT NULL
          AND NULLIF(BTRIM(thumbnail_url), '') IS NOT NULL
          AND image_url <> thumbnail_url
           THEN jsonb_build_array(image_url, thumbnail_url)
         WHEN NULLIF(BTRIM(image_url), '') IS NOT NULL
           THEN jsonb_build_array(image_url)
         WHEN NULLIF(BTRIM(thumbnail_url), '') IS NOT NULL
           THEN jsonb_build_array(thumbnail_url)
         ELSE '[]'::jsonb
       END`,
      { transaction }
    )
    await queryInterface.removeIndex('products', 'products_sku_unique_idx', {
      transaction,
    })
    await queryInterface.removeColumn('products', 'sku', { transaction })
    await queryInterface.removeColumn('products', 'price', { transaction })
    await queryInterface.removeColumn('products', 'stock', { transaction })
    await queryInterface.removeColumn('products', 'image_url', { transaction })
    await queryInterface.removeColumn('products', 'thumbnail_url', { transaction })

    await queryInterface.addColumn(
      'orders',
      'subtotal_amount',
      {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'shipping_amount',
      {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'tax_amount',
      {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'discount_amount',
      {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'cancelled_at',
      { type: DataTypes.DATE, allowNull: true },
      { transaction }
    )
    await queryInterface.addColumn(
      'orders',
      'cancellation_reason',
      { type: DataTypes.TEXT, allowNull: true },
      { transaction }
    )
    await queryInterface.sequelize.query(
      'UPDATE orders SET subtotal_amount = total_amount',
      { transaction }
    )

    await queryInterface.createTable(
      'payments',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        order_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'orders',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
        },
        provider: {
          type: DataTypes.STRING(50),
          allowNull: false,
        },
        provider_payment_id: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM('pending', 'succeeded', 'failed', 'cancelled'),
          allowNull: false,
          defaultValue: 'pending',
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        currency: {
          type: DataTypes.STRING(3),
          allowNull: false,
        },
        failure_reason: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        paid_at: {
          type: DataTypes.DATE,
          allowNull: true,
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
    await queryInterface.addIndex('payments', ['order_id'], {
      name: 'payments_order_id_idx',
      transaction,
    })
    await queryInterface.addIndex(
      'payments',
      ['provider', 'provider_payment_id'],
      {
        unique: true,
        name: 'payments_provider_payment_id_unique',
        transaction,
      }
    )

    await queryInterface.createTable(
      'return_requests',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        order_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'orders',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
        },
        status: {
          type: DataTypes.ENUM(
            'requested',
            'approved',
            'rejected',
            'received',
            'completed',
            'cancelled'
          ),
          allowNull: false,
          defaultValue: 'requested',
        },
        reason: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        resolved_at: {
          type: DataTypes.DATE,
          allowNull: true,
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
    await queryInterface.addIndex('return_requests', ['order_id'], {
      name: 'return_requests_order_id_idx',
      transaction,
    })

    await queryInterface.createTable(
      'return_items',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        return_request_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'return_requests',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
        },
        order_item_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'order_items',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
        },
        quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        restocked: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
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
    await queryInterface.addIndex(
      'return_items',
      ['return_request_id', 'order_item_id'],
      {
        unique: true,
        name: 'return_items_request_order_item_unique',
        transaction,
      }
    )
    await queryInterface.addIndex('return_items', ['order_item_id'], {
      name: 'return_items_order_item_id_idx',
      transaction,
    })

    await queryInterface.createTable(
      'refunds',
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        payment_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'payments',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT',
        },
        return_request_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'return_requests',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        provider_refund_id: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM('pending', 'succeeded', 'failed'),
          allowNull: false,
          defaultValue: 'pending',
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        reason: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        refunded_at: {
          type: DataTypes.DATE,
          allowNull: true,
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
    await queryInterface.addIndex('refunds', ['payment_id'], {
      name: 'refunds_payment_id_idx',
      transaction,
    })
    await queryInterface.addIndex('refunds', ['return_request_id'], {
      name: 'refunds_return_request_id_idx',
      transaction,
    })
    await queryInterface.addIndex('refunds', ['provider_refund_id'], {
      unique: true,
      name: 'refunds_provider_refund_id_unique',
      transaction,
    })
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const [[variantCount]] = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count
       FROM (
         SELECT product_id
         FROM product_variants
         GROUP BY product_id
         HAVING COUNT(*) > 1
       ) AS products_with_multiple_variants`,
      { transaction }
    )
    if (Number(variantCount.count) > 0) {
      throw new Error(
        'Cannot revert product variants while a product has multiple variants'
      )
    }

    const [[variantData]] = await queryInterface.sequelize.query(
      `SELECT EXISTS (
         SELECT 1
         FROM product_variants
         WHERE variant_attributes <> '{}'::jsonb
       ) AS has_variant_attributes,
       EXISTS (
         SELECT 1
         FROM products
         WHERE jsonb_array_length(images) > 2
       ) AS has_more_than_two_images,
       EXISTS (
         SELECT 1
         FROM orders
         WHERE shipping_amount <> 0
            OR tax_amount <> 0
            OR discount_amount <> 0
            OR cancelled_at IS NOT NULL
            OR cancellation_reason IS NOT NULL
       ) AS has_new_order_data`,
      { transaction }
    )
    if (
      variantData.has_variant_attributes ||
      variantData.has_more_than_two_images ||
      variantData.has_new_order_data
    ) {
      throw new Error(
        'Cannot revert because variant, image, order, or cancellation data would be lost'
      )
    }

    const [[financialData]] = await queryInterface.sequelize.query(
      `SELECT
         EXISTS (SELECT 1 FROM payments) AS has_payments,
         EXISTS (SELECT 1 FROM refunds) AS has_refunds,
         EXISTS (SELECT 1 FROM return_requests) AS has_returns`,
      { transaction }
    )
    if (
      financialData.has_payments ||
      financialData.has_refunds ||
      financialData.has_returns
    ) {
      throw new Error(
        'Cannot revert while payment, refund, or return records exist'
      )
    }

    await queryInterface.addColumn(
      'products',
      'sku',
      { type: DataTypes.STRING(64), allowNull: true },
      { transaction }
    )
    await queryInterface.addColumn(
      'products',
      'price',
      { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      { transaction }
    )
    await queryInterface.addColumn(
      'products',
      'stock',
      { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
      { transaction }
    )
    await queryInterface.addColumn(
      'products',
      'image_url',
      { type: DataTypes.STRING(500), allowNull: true },
      { transaction }
    )
    await queryInterface.addColumn(
      'products',
      'thumbnail_url',
      { type: DataTypes.STRING(500), allowNull: true },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE products AS product
       SET sku = variant.sku,
           price = variant.price,
           stock = variant.stock
       FROM product_variants AS variant
       WHERE variant.product_id = product.id`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE products
       SET sku = 'LEGACY-' || UPPER(REPLACE(id::text, '-', '')),
           price = 0,
           stock = 0
       WHERE sku IS NULL`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE products
       SET image_url = images ->> 0
       WHERE jsonb_typeof(images) = 'array' AND jsonb_array_length(images) > 0`,
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE products
       SET thumbnail_url = images ->> 1
       WHERE jsonb_typeof(images) = 'array' AND jsonb_array_length(images) > 1`,
      { transaction }
    )
    await queryInterface.changeColumn(
      'products',
      'sku',
      { type: DataTypes.STRING(64), allowNull: false },
      { transaction }
    )
    await queryInterface.changeColumn(
      'products',
      'price',
      { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      { transaction }
    )
    await queryInterface.changeColumn(
      'products',
      'stock',
      { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      { transaction }
    )
    await queryInterface.addIndex('products', ['sku'], {
      unique: true,
      name: 'products_sku_unique_idx',
      transaction,
    })

    await queryInterface.removeIndex(
      'cart_items',
      'cart_items_user_variant_unique',
      { transaction }
    )
    await queryInterface.removeIndex(
      'cart_items',
      'cart_items_product_variant_id_idx',
      { transaction }
    )
    await queryInterface.addColumn(
      'cart_items',
      'product_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'products',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE cart_items AS cart
       SET product_id = variant.product_id
       FROM product_variants AS variant
       WHERE variant.id = cart.product_variant_id`,
      { transaction }
    )
    await queryInterface.changeColumn(
      'cart_items',
      'product_id',
      {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'products',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      { transaction }
    )
    await queryInterface.removeColumn(
      'cart_items',
      'product_variant_id',
      { transaction }
    )
    await queryInterface.addIndex('cart_items', ['user_id', 'product_id'], {
      unique: true,
      name: 'cart_items_user_product_unique',
      transaction,
    })

    await queryInterface.removeIndex(
      'order_items',
      'order_items_product_variant_id_idx',
      { transaction }
    )
    await queryInterface.addColumn(
      'order_items',
      'product_id',
      {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'products',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      { transaction }
    )
    await queryInterface.sequelize.query(
      `UPDATE order_items AS order_item
       SET product_id = variant.product_id
       FROM product_variants AS variant
       WHERE variant.id = order_item.product_variant_id`,
      { transaction }
    )
    await queryInterface.removeColumn(
      'order_items',
      'product_variant_id',
      { transaction }
    )
    await queryInterface.removeColumn('order_items', 'variant_sku', {
      transaction,
    })
    await queryInterface.removeColumn('order_items', 'variant_attributes', {
      transaction,
    })
    await queryInterface.removeConstraint(
      'order_items',
      'order_items_order_id_fkey',
      { transaction }
    )
    await queryInterface.addConstraint('order_items', {
      fields: ['order_id'],
      type: 'foreign key',
      name: 'order_items_order_id_fkey',
      references: { table: 'orders', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      transaction,
    })

    await queryInterface.dropTable('refunds', { transaction })
    await queryInterface.dropTable('return_items', { transaction })
    await queryInterface.dropTable('return_requests', { transaction })
    await queryInterface.dropTable('payments', { transaction })
    await queryInterface.dropEnum('enum_refunds_status', { transaction })
    await queryInterface.dropEnum('enum_return_requests_status', { transaction })
    await queryInterface.dropEnum('enum_payments_status', { transaction })

    await queryInterface.removeColumn('orders', 'subtotal_amount', { transaction })
    await queryInterface.removeColumn('orders', 'shipping_amount', { transaction })
    await queryInterface.removeColumn('orders', 'tax_amount', { transaction })
    await queryInterface.removeColumn('orders', 'discount_amount', { transaction })
    await queryInterface.removeColumn('orders', 'cancelled_at', { transaction })
    await queryInterface.removeColumn(
      'orders',
      'cancellation_reason',
      { transaction }
    )

    await queryInterface.removeColumn('products', 'images', { transaction })
    await queryInterface.dropTable('product_variants', { transaction })
  })
}
