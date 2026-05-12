// src/services/authService.js
const db = require('../models/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class AuthService {
    async register(email, password, fullName) {
        // Check if user already exists
        const [existing] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );
        
        if (existing.length > 0) {
            throw new Error('Email already registered');
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const [result] = await db.query(
            `INSERT INTO users (email, password_hash, full_name, role) 
             VALUES (?, ?, ?, 'passenger')`,
            [email, hashedPassword, fullName]
        );
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: result.insertId, email, role: 'passenger' },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );
        
        return {
            success: true,
            token,
            user: {
                id: result.insertId,
                email,
                fullName,
                role: 'passenger'
            }
        };
    }
    
    async login(email, password) {
        // Find user
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            throw new Error('Invalid email or password');
        }
        
        const user = users[0];
        
        // Verify password
        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            throw new Error('Invalid email or password');
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );
        
        return {
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role
            }
        };
    }
    
    async getMe(userId) {
        const [users] = await db.query(
            'SELECT id, email, full_name, role, created_at FROM users WHERE id = ?',
            [userId]
        );
        
        if (users.length === 0) {
            throw new Error('User not found');
        }
        
        const user = users[0];
        return {
            id: user.id,
            email: user.email,
            fullName: user.full_name,
            role: user.role,
            createdAt: user.created_at
        };
    }
}

module.exports = new AuthService();