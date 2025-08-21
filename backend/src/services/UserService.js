const IUserService = require('../interfaces/IUserService');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class UserService extends IUserService {
  async createUser(userData) {
    try {
      const { name, email, password } = userData;
      
      // Verificar se usuário já existe
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new Error('Usuário já existe com este email');
      }

      // Hash da senha
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Criar usuário
      const user = new User({
        name,
        email,
        password: hashedPassword
      });

      await user.save();
      
      // Remover senha do retorno
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.refreshTokens;
      
      return userResponse;
    } catch (error) {
      throw new Error(`Erro ao criar usuário: ${error.message}`);
    }
  }

  async findUserByEmail(email) {
    try {
      return await User.findOne({ email }).select('-refreshTokens');
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por email: ${error.message}`);
    }
  }

  async findUserById(id) {
    try {
      return await User.findById(id).select('-password -refreshTokens');
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por ID: ${error.message}`);
    }
  }

  async updateUser(id, updateData) {
    try {
      const allowedUpdates = ['name', 'email'];
      const updates = Object.keys(updateData);
      const isValidOperation = updates.every(update => allowedUpdates.includes(update));
      
      if (!isValidOperation) {
        throw new Error('Atualizações inválidas');
      }

      const user = await User.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true, runValidators: true }
      ).select('-password -refreshTokens');
      
      if (!user) {
        throw new Error('Usuário não encontrado');
      }
      
      return user;
    } catch (error) {
      throw new Error(`Erro ao atualizar usuário: ${error.message}`);
    }
  }

  async authenticateUser(email, password) {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        throw new Error('Credenciais inválidas');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new Error('Credenciais inválidas');
      }

      return user;
    } catch (error) {
      throw new Error(`Erro na autenticação: ${error.message}`);
    }
  }

  async generateTokens(userId) {
    try {
      const accessToken = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
      );

      const refreshToken = crypto.randomBytes(40).toString('hex');
      const refreshTokenExpiry = new Date();
      refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7); // 7 dias

      // Salvar refresh token no usuário
      await User.findByIdAndUpdate(userId, {
        $push: {
          refreshTokens: {
            token: refreshToken,
            expiresAt: refreshTokenExpiry
          }
        }
      });

      return {
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '15m'
      };
    } catch (error) {
      throw new Error(`Erro ao gerar tokens: ${error.message}`);
    }
  }

  async refreshToken(refreshToken) {
    try {
      const user = await User.findOne({
        'refreshTokens.token': refreshToken,
        'refreshTokens.expiresAt': { $gt: new Date() }
      });

      if (!user) {
        throw new Error('Refresh token inválido ou expirado');
      }

      // Remover o refresh token usado
      await User.findByIdAndUpdate(user._id, {
        $pull: {
          refreshTokens: { token: refreshToken }
        }
      });

      // Gerar novos tokens
      return await this.generateTokens(user._id);
    } catch (error) {
      throw new Error(`Erro ao renovar token: ${error.message}`);
    }
  }

  async revokeToken(refreshToken) {
    try {
      const result = await User.updateOne(
        { 'refreshTokens.token': refreshToken },
        { $pull: { refreshTokens: { token: refreshToken } } }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      throw new Error(`Erro ao revogar token: ${error.message}`);
    }
  }

  async revokeAllTokens(userId) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: { refreshTokens: [] }
      });
      return true;
    } catch (error) {
      throw new Error(`Erro ao revogar todos os tokens: ${error.message}`);
    }
  }
}

module.exports = UserService;