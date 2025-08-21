const { validationResult } = require('express-validator');
const { TYPES } = require('../interfaces/types');
const { inject } = require('inversify');

class AuthController {
  constructor(userService) {
    this.userService = userService;
  }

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

      // Use UserService instead of direct model access
      const user = await this.userService.createUser({ name, email, password });
      const tokens = await this.userService.generateTokens(user._id);

      res.status(201).json({
        message: 'Usuário criado com sucesso',
        user,
        tokens
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        message: error.message || 'Erro interno do servidor'
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      // Use UserService for authentication
      const user = await this.userService.authenticateUser(email, password);
      const tokens = await this.userService.generateTokens(user._id);

      // Remove sensitive data
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.refreshTokens;

      res.json({
        message: 'Login realizado com sucesso',
        user: userResponse,
        tokens
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({
        message: error.message || 'Credenciais inválidas'
      });
    }
  }

  // Refresh access token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          message: 'Refresh token é obrigatório'
        });
      }

      const tokens = await this.userService.refreshToken(refreshToken);

      res.json({
        message: 'Token renovado com sucesso',
        tokens
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(401).json({
        message: error.message || 'Refresh token inválido'
      });
    }
  }

  // Logout user (revoke refresh token)
  async logout(req, res) {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await this.userService.revokeToken(refreshToken);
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
      const userId = req.user.userId;
      await this.userService.revokeAllTokens(userId);

      res.json({
        message: 'Logout de todos os dispositivos realizado com sucesso'
      });
    } catch (error) {
      console.error('Logout all error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get user profile
  async getProfile(req, res) {
    try {
      const userId = req.user.userId;
      const user = await this.userService.findUserById(userId);

      if (!user) {
        return res.status(404).json({
          message: 'Usuário não encontrado'
        });
      }

      res.json({
        user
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

      const userId = req.user.userId;
      const updateData = req.body;

      const user = await this.userService.updateUser(userId, updateData);

      res.json({
        message: 'Perfil atualizado com sucesso',
        user
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        message: error.message || 'Erro interno do servidor'
      });
    }
  }
}

// Configurar injeção de dependência manualmente
AuthController.prototype.constructor = function(userService) {
  this.userService = userService;
};

module.exports = AuthController;