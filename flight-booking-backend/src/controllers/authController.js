// src/controllers/authController.js
const authService = require('../services/authService');

class AuthController {
    async register(req, res) {
        try {
            const { email, password, fullName } = req.body;
            
            // Validation
            if (!email || !password || !fullName) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: email, password, fullName'
                });
            }
            
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    error: 'Password must be at least 6 characters'
                });
            }
            
            const result = await authService.register(email, password, fullName);
            res.status(201).json(result);
            
        } catch (error) {
            console.error('Register error:', error.message);
            
            if (error.message === 'Email already registered') {
                return res.status(409).json({ success: false, error: error.message });
            }
            
            res.status(500).json({ success: false, error: 'Internal server error' });
        }
    }
    
    async login(req, res) {
        try {
            const { email, password } = req.body;
            
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: email, password'
                });
            }
            
            const result = await authService.login(email, password);
            res.json(result);
            
        } catch (error) {
            console.error('Login error:', error.message);
            
            if (error.message === 'Invalid email or password') {
                return res.status(401).json({ success: false, error: error.message });
            }
            
            res.status(500).json({ success: false, error: 'Internal server error' });
        }
    }
    
    async getMe(req, res) {
        try {
            const userId = req.userId; // Set by auth middleware
            const user = await authService.getMe(userId);
            res.json({ success: true, user });
        } catch (error) {
            console.error('Get me error:', error.message);
            res.status(404).json({ success: false, error: error.message });
        }
    }
}

module.exports = new AuthController();