const { OAuth2Client } = require('google-auth-library');
const { User } = require('../models');
const { compare } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class AuthController {
  static async register(req, res, next) {
    try {
      const { username, email, password } = req.body;
      const user = await User.create({ username, email, password });
      res.status(201).json({ id: user.id, username: user.username, email: user.email });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) throw { name: 'BadRequest', message: 'Email and password are required' };

      const user = await User.findOne({ where: { email } });
      if (!user || !compare(password, user.password)) throw { name: 'LoginError' };

      const access_token = signToken({ id: user.id, email: user.email });
      res.status(200).json({ access_token });
    } catch (error) {
      next(error);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const { google_token } = req.body;
      if (!google_token) throw { name: 'BadRequest', message: 'Google token is required' };

      const ticket = await client.verifyIdToken({
        idToken: google_token,
        audience: process.env.GOOGLE_CLIENT_ID
      });
      const payload = ticket.getPayload();
      const [user] = await User.findOrCreate({
        where: { email: payload.email },
        defaults: {
          username: payload.name || payload.email.split('@')[0],
          email: payload.email,
          password: Math.random().toString(36).slice(2)
        }
      });

      const access_token = signToken({ id: user.id, email: user.email });
      res.status(200).json({ access_token });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
