import 'dotenv/config'
import { Umzug, SequelizeStorage } from 'umzug'
import { sequelize } from './config/db.js'


const migrator = new Umzug({
  migrations: { glob: 'src/migrations/*.js' },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
})

const action = process.argv[2] ?? 'up'

if (action !== 'up' && action !== 'down') {
  throw new Error('Use "up" or "down"')
}

try {
  await sequelize.authenticate()

  if (action === 'up') {
    await migrator.up()
  } else {
    await migrator.down()
  }
} finally {
  await sequelize.close()
}