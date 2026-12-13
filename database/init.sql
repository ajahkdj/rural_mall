-- 乡村振兴助农商城 建表脚本（MySQL 8.0）
-- 字符集 utf8mb4，支持中文与 emoji

CREATE DATABASE IF NOT EXISTS `助农商城` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `助农商城`;

-- 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  `password_hash` VARCHAR(200) NOT NULL COMMENT '密码哈希(bcrypt)',
  `nickname` VARCHAR(50) DEFAULT '' COMMENT '昵称',
  `role` ENUM('user','admin') DEFAULT 'user' COMMENT '角色',
  `phone` VARCHAR(20) DEFAULT '' COMMENT '手机号',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 商品分类表
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL COMMENT '分类名',
  `sort` INT DEFAULT 0 COMMENT '排序',
  `icon` VARCHAR(200) DEFAULT '' COMMENT '图标'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

-- 商品表
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '商品名',
  `category_id` INT NOT NULL COMMENT '分类ID',
  `price` DECIMAL(10,2) NOT NULL COMMENT '单价(元)',
  `stock` INT NOT NULL DEFAULT 0 COMMENT '库存',
  `unit` VARCHAR(20) DEFAULT '份' COMMENT '单位',
  `origin` VARCHAR(100) DEFAULT '' COMMENT '产地',
  `cover` VARCHAR(300) DEFAULT '' COMMENT '封面图',
  `description` VARCHAR(500) DEFAULT '' COMMENT '描述',
  `status` TINYINT DEFAULT 1 COMMENT '1上架 0下架',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_category` (`category_id`),
  INDEX `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- 购物车表
CREATE TABLE IF NOT EXISTS `cart` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '用户ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `selected` TINYINT DEFAULT 1 COMMENT '是否勾选',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='购物车表';

-- 订单表
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_no` VARCHAR(40) NOT NULL UNIQUE COMMENT '订单号',
  `user_id` INT NOT NULL COMMENT '用户ID',
  `total_amount` DECIMAL(10,2) NOT NULL COMMENT '订单总额',
  `status` ENUM('pending','paid','cancelled') DEFAULT 'pending' COMMENT '状态',
  `receiver` VARCHAR(50) DEFAULT '' COMMENT '收货人',
  `phone` VARCHAR(20) DEFAULT '' COMMENT '收货手机号',
  `address` VARCHAR(300) DEFAULT '' COMMENT '收货地址',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 订单明细表
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL COMMENT '订单ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `product_name` VARCHAR(100) NOT NULL COMMENT '商品名(快照)',
  `price` DECIMAL(10,2) NOT NULL COMMENT '下单单价(快照)',
  `quantity` INT NOT NULL COMMENT '数量',
  INDEX `idx_order` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';
