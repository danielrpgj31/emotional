const { validationResult } = require('express-validator');
const User = require('../models/User');
const { generateTokens, verifyRefreshToken } = require('../middleware/auth');

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          message: 'Usuário já existe com este email'
        });
      }

      // Create new user
      const user = new User({
        name,
        email,
        password
      });

      await user.save();

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user._id);
      
      // Save refresh token
      await user.addRefreshToken(refreshToken);

      res.status(201).json({
        message: 'Usuário criado com sucesso',
        user: user.toJSON(),
        tokens: {
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          message: 'Credenciais inválidas'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          message: 'Conta desativada. Entre em contato com o suporte.'
        });
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          message: 'Credenciais inválidas'
        });
      }

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user._id);
      
      // Save refresh token and update last login
      await user.addRefreshToken(refreshToken);
      await user.updateLastLogin();

      res.json({
        message: 'Login realizado com sucesso',
        user: user.toJSON(),
        tokens: {
          accessToken,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Refresh access token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(401).json({
          message: 'Refresh token é obrigatório'
        });
      }

      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);
      
      // Find user and check if refresh token exists
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({
          message: 'Usuário não encontrado'
        });
      }

      const tokenExists = user.refreshTokens.some(rt => rt.token === refreshToken);
      if (!tokenExists) {
        return res.status(401).json({
          message: 'Refresh token inválido'
        });
      }

      // Generate new tokens
      const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
      
      // Remove old refresh token and add new one
      await user.removeRefreshToken(refreshToken);
      await user.addRefreshToken(newRefreshToken);

      res.json({
        message: 'Token renovado com sucesso',
        tokens: {
          accessToken,
          refreshToken: newRefreshToken
        }
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(401).json({
        message: 'Refresh token inválido ou expirado'
      });
    }
  }

  // Logout user
  async logout(req, res) {
    try {
      const { refreshToken } = req.body;
      const user = req.user;

      if (refreshToken) {
        await user.removeRefreshToken(refreshToken);
      }

      res.json({
        message: 'Logout realizado com sucesso'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Logout from all devices
  async logoutAll(req, res) {
    try {
      const user = req.user;
      await user.removeAllRefreshTokens();

      res.json({
        message: 'Logout realizado em todos os dispositivos'
      });
    } catch (error) {
      console.error('Logout all error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get current user profile
  async getProfile(req, res) {
    try {
      const user = req.user;
      res.json({
        user: user.toJSON()
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const user = req.user;
      const allowedUpdates = ['name', 'profile'];
      const updates = {};

      Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          updates[key] = req.body[key];
        }
      });

      Object.assign(user, updates);
      await user.save();

      res.json({
        message: 'Perfil atualizado com sucesso',
        user: user.toJSON()
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = new AuthController();