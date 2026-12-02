import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address')
  .max(254, 'Email must be 254 characters or fewer')
  .transform((email) => email.toLowerCase())

const passwordByteLimit = (password) => Buffer.byteLength(password, 'utf8') <= 72

const registerPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine(passwordByteLimit, 'Password must be 72 bytes or fewer')

const loginPasswordSchema = z
  .string()
  .min(1, 'Password is required')
  .refine(passwordByteLimit, 'Password must be 72 bytes or fewer')

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name must be 100 characters or fewer'),
    email: emailSchema,
    password: registerPasswordSchema,
    contact: z
      .string()
      .trim()
      .max(20, 'Contact must be 20 characters or fewer')
      .regex(/^\+?[0-9]{10,15}$/, 'Enter a valid phone number')
      .optional(),
  })
  .strict()

export const loginSchema = z
  .object({
    email: emailSchema,
    password: loginPasswordSchema,
  })
  .strict()
