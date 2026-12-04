// import dns from 'node:dns'
import { Sequelize } from 'sequelize'

// Prefer IPv4 because this runtime cannot reach the database over IPv6.
// dns.setDefaultResultOrder('ipv4first')

const dbUrl = process.env.DATABASE_URL
if (!dbUrl) {
    throw new Error('DATABASE_URL is not set')
}

const useSSL = dbUrl.includes('neon.tech')

export const sequelize = new Sequelize(dbUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: useSSL ? { ssl: { require: true, rejectUnauthorized: true } } : {},
})

export const connectDB = async () => {
    await sequelize.authenticate()
    console.log('Database connected');
    
}