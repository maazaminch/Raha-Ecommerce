import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { sequelize } from './config/db.js'
import { Category, User } from './models/index.js'

const demoUsers = [
  {
    name: 'Maaz',
    email: 'maaz@gmail.com',
    role: 'admin',
    passwordVariable: 'SEED_ADMIN_PASSWORD',
  },
  {
    name: 'Demo User 1',
    email: 'demo1@example.com',
    role: 'user',
    passwordVariable: 'SEED_USER_PASSWORD',
  },
  {
    name: 'Demo User 2',
    email: 'demo2@example.com',
    role: 'user',
    passwordVariable: 'SEED_USER_PASSWORD',
  },
]

const categoryTree = [
  { name: 'Men', slug: 'men' },
  { name: 'Women', slug: 'women' },
  { name: 'Kids', slug: 'kids' },
]

async function seedUser(user, transaction) {
  const password = process.env[user.passwordVariable]
  if (!password || Buffer.byteLength(password, 'utf8') < 8) {
    throw new Error(
      `${user.passwordVariable} must be set to a password of at least 8 bytes`
    )
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error(`${user.passwordVariable} must be 72 bytes or fewer`)
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const existingUser = await User.findOne({
    where: { email: user.email },
    transaction,
  })

  if (existingUser) {
    await existingUser.update(
      {
        name: user.name,
        password: passwordHash,
        role: user.role,
      },
      { transaction }
    )
    return 'updated'
  }

  await User.create(
    {
      name: user.name,
      email: user.email,
      password: passwordHash,
      role: user.role,
    },
    { transaction }
  )
  return 'created'
}

async function seedCategory({ name, slug, parentId }, transaction) {
  const existingCategory = await Category.findOne({
    where: { slug },
    transaction,
  })

  if (existingCategory) {
    if (existingCategory.parentId !== parentId) {
      throw new Error(
        `Category "${slug}" already exists under a different parent`
      )
    }

    await existingCategory.update(
      { name, isActive: true },
      { transaction }
    )
    return 'updated'
  }

  await Category.create(
    {
      name,
      slug,
      parentId,
      isActive: true,
    },
    { transaction }
  )
  return 'created'
}

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set')
  }

  let databaseHost
  try {
    databaseHost = new URL(databaseUrl).hostname
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL')
  }

  if (!['localhost', '127.0.0.1', '::1'].includes(databaseHost)) {
    throw new Error(
      'Refusing to seed a non-local database. Point DATABASE_URL to localhost first.'
    )
  }

  await sequelize.authenticate()

  const result = await sequelize.transaction(async (transaction) => {
    const userResults = { created: 0, updated: 0 }
    for (const user of demoUsers) {
      const action = await seedUser(user, transaction)
      userResults[action] += 1
    }

    const categoryResults = { created: 0, updated: 0 }
    for (const parent of categoryTree) {
      const parentAction = await seedCategory(
        { ...parent, parentId: null },
        transaction
      )
      categoryResults[parentAction] += 1

      for (const child of [
        { name: 'Clothing', slug: `${parent.slug}-clothing` },
        { name: 'Shoes', slug: `${parent.slug}-shoes` },
      ]) {
        const parentCategory = await Category.findOne({
          where: { slug: parent.slug },
          transaction,
        })
        if (!parentCategory) {
          throw new Error(`Could not find parent category "${parent.slug}"`)
        }

        const categoryAction = await seedCategory(
          { ...child, parentId: parentCategory.id },
          transaction
        )
        categoryResults[categoryAction] += 1
      }
    }

    return { userResults, categoryResults }
  })

  console.log(
    `Seed complete. Users created: ${result.userResults.created}, updated: ${result.userResults.updated}. Categories created: ${result.categoryResults.created}, updated: ${result.categoryResults.updated}.`
  )
}

try {
  await runSeed()
} catch (error) {
  console.error(
    `Seed failed: ${error instanceof Error ? error.message : 'Unknown error'}`
  )
  process.exitCode = 1
} finally {
  await sequelize.close()
}
