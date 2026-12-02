import { DataTypes } from "sequelize";
import { sequelize } from '../config/db.js'

export const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(254),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        contact: {
            type: DataTypes.STRING(20),
            allowNull: true,
            unique: { name: 'users_contact_unique_idx' },
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'password_hash',
        },
        role: {
            type: DataTypes.ENUM('user', 'admin'),
            allowNull: false,
            defaultValue: 'user'
        },   
    },
    {
        tableName: 'users',
        timestamps: true,
        underscored: true,
    })

    