class IUserService {
  async createUser(userData) {
    throw new Error('Method createUser must be implemented');
  }

  async findUserByEmail(email) {
    throw new Error('Method findUserByEmail must be implemented');
  }

  async findUserById(id) {
    throw new Error('Method findUserById must be implemented');
  }

  async updateUser(id, updateData) {
    throw new Error('Method updateUser must be implemented');
  }

  async authenticateUser(email, password) {
    throw new Error('Method authenticateUser must be implemented');
  }

  async generateTokens(userId) {
    throw new Error('Method generateTokens must be implemented');
  }

  async refreshToken(refreshToken) {
    throw new Error('Method refreshToken must be implemented');
  }

  async revokeToken(refreshToken) {
    throw new Error('Method revokeToken must be implemented');
  }

  async revokeAllTokens(userId) {
    throw new Error('Method revokeAllTokens must be implemented');
  }
}

module.exports = IUserService;