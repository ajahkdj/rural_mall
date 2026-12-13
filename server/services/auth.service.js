'use strict';
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwt: jwtCfg } = require('../config');
const { AppError } = require('../utils/response');
const { maskPhone } = require('../utils/mask');

/** 登录：校验密码，签发 JWT，返回脱敏用户信息 */
async function login(username, password) {
  const user = await db.getUserByUsername(username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    throw new AppError(4002, '账号或密码错误');
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    jwtCfg.secret,
    { expiresIn: jwtCfg.expiresIn }
  );
  return {
    token,
    userInfo: {
      id: user.id, username: user.username, nickname: user.nickname,
      role: user.role, phone: maskPhone(user.phone),
    },
  };
}

/** 个人信息：手机号脱敏后对外返回 */
async function profile(userId) {
  const user = await db.getUserById(userId);
  if (!user) throw new AppError(4003, '用户不存在', 404);
  return {
    id: user.id, username: user.username, nickname: user.nickname,
    role: user.role, phone: maskPhone(user.phone),
  };
}

/** 注册（普通用户） */
async function register({ username, password, nickname, phone }) {
  if (!username || !password) throw new AppError(400, '用户名与密码必填');
  if (password.length < 6) throw new AppError(400, '密码长度至少 6 位');
  const passwordHash = bcrypt.hashSync(password, 10);
  const user = await db.createUser({ username, passwordHash, nickname: nickname || '助农用户', role: 'user', phone: phone || '' });
  return { id: user.id, username: user.username, nickname: user.nickname, role: user.role, phone: maskPhone(user.phone) };
}

module.exports = { login, profile, register };
