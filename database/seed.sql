-- 种子数据（密码均为 123456 的 bcrypt 哈希，可通过 node -e 生成）

USE `助农商城`;

INSERT INTO `users` (`username`, `password_hash`, `nickname`, `role`, `phone`) VALUES
('admin', '$2a$10$KN2PUzLO3jY7q2kJV8IjwuA8PBEwHHbdugU9yjt0jnIgHbd5tmMTO', '商城管理员', 'admin', '13800138000'),
('user',  '$2a$10$KN2PUzLO3jY7q2kJV8IjwuA8PBEwHHbdugU9yjt0jnIgHbd5tmMTO', '助农用户',   'user',  '13900139000');

INSERT INTO `categories` (`id`, `name`, `sort`, `icon`) VALUES
(1, '新鲜水果', 10, '🍎'),
(2, '粮油米面', 20, '🌾'),
(3, '茶叶饮品', 30, '🍵'),
(4, '特色干货', 40, '🥜'),
(5, '有机蔬菜', 50, '🥬');

INSERT INTO `products` (`id`, `name`, `category_id`, `price`, `stock`, `unit`, `origin`, `cover`, `description`) VALUES
(1,  '陕西洛川红富士苹果', 1, 39.90, 120, '箱(5斤)', '陕西洛川', 'images/apple.svg',  '脆甜多汁，日照充足，农家直发'),
(2,  '四川蒲江猕猴桃',     1, 49.90, 80,  '箱(12枚)', '四川蒲江', 'images/kiwi.svg',   '果肉细嫩，酸甜适中，富含维C'),
(3,  '辽宁丹东草莓',       1, 59.90, 60,  '盒(2斤)',  '辽宁丹东', 'images/strawberry.svg', '奶油草莓，香甜浓郁，现摘现发'),
(4,  '东北五常大米',       2, 88.00, 200, '袋(10斤)', '黑龙江五常', 'images/rice.svg', '稻花香2号，颗粒饱满，香软可口'),
(5,  '河南石磨全麦面粉',   2, 35.00, 150, '袋(5斤)',  '河南新乡', 'images/flour.svg', '石磨工艺，保留麦香，无添加'),
(6,  '福建武夷岩茶',       3, 128.00, 90, '盒',      '福建武夷山', 'images/tea.svg', '大红袍，岩韵明显，手工烘焙'),
(7,  '云南普洱古树茶',     3, 99.00, 70,  '饼',      '云南西双版纳', 'images/tea.svg', '古树春茶，陈香浓郁，越陈越香'),
(8,  '新疆和田红枣',       4, 45.00, 300, '袋(2斤)', '新疆和田', 'images/date.svg',  '皮薄肉厚，甘甜可口，自然晾晒'),
(9,  '东北黑木耳',         4, 38.00, 180, '袋(500g)', '黑龙江牡丹江', 'images/mushroom.svg', '肉质肥厚，口感爽脆，山珍佳品'),
(10, '山东寿光有机黄瓜',   5, 19.90, 250, '箱(5斤)', '山东寿光', 'images/cucumber.svg', '有机种植，清脆爽口，绿色健康'),
(11, '云南高山西兰花',     5, 25.00, 140, '箱(4斤)', '云南昆明', 'images/broccoli.svg', '高山种植，花球紧实，营养丰富'),
(12, '广西土蜂蜜',         4, 68.00, 100, '瓶(500g)', '广西桂林', 'images/honey.svg', '土蜂酿制，自然成熟，回味甘甜');
