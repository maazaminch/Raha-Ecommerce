import { Sequelize } from 'sequelize'

const dbUrl = process.env.DATABASE_URL
if (!dbUrl) {
    throw new Error('DATABASE_URL is not set')
}

export const sequelize = new Sequelize(dbUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
        ssl: {
            require: true,
        },
    },
})

export const connectDB = async () => {
    await sequelize.authenticate()
    console.log('Database connected');
    
}