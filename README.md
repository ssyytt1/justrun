# JustRun - 横版跑酷小游戏

网页版横版无尽跑酷游戏，灵感来自天天酷跑。Spring Boot 后端 + 纯原生 Canvas 前端，开箱即跑。

## 技术栈

| 层 | 技术 |
|---|------|
| 后端框架 | Spring Boot 4.0.6 + Java 17 |
| 数据库 | MySQL 5.7+ / 8.0 + Spring Data JPA |
| 前端 | HTML5 Canvas + 原生 JavaScript（无框架） |
| 构建 | Maven |

## 目录结构

```
justrun/
├── pom.xml
├── README.md
└── src/main/
    ├── java/com/example/justrun/
    │   ├── JustrunApplication.java          # 启动类
    │   ├── entity/
    │   │   ├── Player.java                  # 玩家实体
    │   │   └── Score.java                   # 分数实体
    │   ├── dto/
    │   │   ├── PlayerDTO.java               # 玩家传输对象
    │   │   ├── ScoreDTO.java                # 分数传输对象
    │   │   └── ScoreRequest.java            # 提交分数请求体
    │   ├── repository/
    │   │   ├── PlayerRepository.java        # 玩家数据访问
    │   │   └── ScoreRepository.java         # 分数数据访问
    │   └── controller/
    │       ├── PlayerController.java        # 玩家接口
    │       └── ScoreController.java         # 分数接口
    └── resources/
        ├── application.properties           # 配置文件
        └── static/
            ├── index.html                   # 入口页面
            ├── css/game.css                 # 界面样式
            └── js/
                ├── main.js                  # 入口：界面流转
                ├── game.js                  # 游戏循环与状态
                ├── player.js                # 玩家物理与状态
                ├── obstacle.js              # 障碍物生成与逻辑
                ├── coin.js                  # 金币生成与逻辑
                ├── track.js                 # 场景管理、碰撞检测
                ├── renderer.js              # Canvas 渲染引擎
                ├── input.js                 # 键盘/触摸输入
                └── api.js                   # 后端 API 通信
```

## 本地开发

### 环境要求

- JDK 17+
- MySQL 5.7+ 或 8.0

### 步骤

1. 创建数据库

```sql
CREATE DATABASE justrun DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改配置（`src/main/resources/application.properties`）

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/justrun?useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=你的密码
```

3. 启动

```bash
./mvnw spring-boot:run
```

4. 访问 http://localhost:8080

## 生产部署

### 服务器环境

| 组件 | 要求 | 说明 |
|------|------|------|
| JDK | 17+ | 唯一必须的运行时 |
| MySQL | 5.7+ / 8.0 | 需提前建好 `justrun` 库 |
| 内存 | 256MB+ | 极简游戏，压力很小 |
| 端口 | 8080 | 默认端口 |

**不需要** Nginx、Node.js 或任何前端构建工具。前端静态文件打包在 jar 内，由 Spring Boot 内置 Tomcat 直接托管。

### 打包

```bash
./mvnw clean package -DskipTests
```

产物：`target/demo-0.0.1-SNAPSHOT.jar`

> 必须加 `clean`，否则 `target/` 中的旧缓存可能导致配置文件不是最新的。

### 运行

```bash
# 基本启动
java -jar demo-0.0.1-SNAPSHOT.jar

# 覆盖数据库配置（推荐，无需改 jar 内文件）
java -jar demo-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url=jdbc:mysql://数据库地址:3306/justrun?useSSL=false&serverTimezone=Asia/Shanghai \
  --spring.datasource.username=root \
  --spring.datasource.password=密码 \
  --server.port=80

# 后台运行
nohup java -jar demo-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url=jdbc:mysql://数据库地址:3306/justrun?useSSL=false&serverTimezone=Asia/Shanghai \
  --spring.datasource.username=root \
  --spring.datasource.password=密码 \
  > justrun.log 2>&1 &
```

命令行参数优先级高于 `application.properties`，本地开发和服务器部署可用同一份 jar。

## 后端 API

### 注册/登录玩家

```
POST /api/players
Content-Type: application/json

请求体：{ "name": "用户名" }

成功 200：{ "id": 1, "name": "用户名" }
用户名已存在 409：错误信息
用户名为空 400：错误信息
```

> 用户名已存在时不会报错，前端会自动以该用户名登录。

### 查询玩家

```
GET /api/players/{name}

成功 200：{ "id": 1, "name": "用户名" }
不存在 404
```

### 提交分数

```
POST /api/scores
Content-Type: application/json

请求体：{ "playerId": 1, "score": 1500, "duration": 42 }

成功 200：{ "id": 1, "playerName": "用户名", "score": 1500, "duration": 42 }
玩家不存在 404
```

### 排行榜

```
GET /api/scores/rank?page=0&size=10

成功 200：
{
  "content": [
    { "id": 1, "playerName": "Alice", "score": 2000, "duration": 55 },
    { "id": 2, "playerName": "Bob", "score": 1500, "duration": 42 }
  ],
  "totalElements": 25,
  "totalPages": 3,
  "number": 0,
  "size": 10
}
```

按分数降序排列，支持分页。

## 数据库表结构

### player 表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, 自增 | 主键 |
| name | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| create_time | DATETIME | | 注册时间（自动填充） |

### score 表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, 自增 | 主键 |
| player_id | BIGINT | FK → player.id, NOT NULL | 关联玩家 |
| score | INT | NOT NULL | 游戏得分 |
| duration | INT | NOT NULL | 存活时长（秒） |
| create_time | DATETIME | | 提交时间（自动填充） |

> JPA `ddl-auto=update` 启动时自动建表，无需手动执行 DDL。

## 前端游戏架构

### 整体流程

```
登录界面 → 输入用户名 → 注册/登录 → 游戏界面 → 碰撞死亡 → 结算界面 → 提交分数
                ↑                                                ↓
                └────────────── 点击再来一局 ←──────────────────┘
```

### 模块职责

| 模块 | 职责 |
|------|------|
| `main.js` | 入口，界面流转，登录/重试/排行榜 |
| `game.js` | 游戏状态机（menu/playing/over），主循环 update→render，加速曲线，计分 |
| `player.js` | 玩家物理：重力、跳跃、二段跳、下蹲滑铲、碰撞体、跑步帧动画 |
| `obstacle.js` | 地面障碍（跳过）与飞行障碍（蹲过）的生成、移动、回收 |
| `coin.js` | 金币生成（不同高度成串）、旋转动画、拾取动画 |
| `track.js` | 统管障碍物与金币的生成/更新/回收/碰撞检测 |
| `renderer.js` | Canvas 绘制：视差背景（天空/山脉/城市）、地面滚动、角色、障碍物、金币 |
| `input.js` | 统一键盘与触摸手势输入，输出动作队列 |
| `api.js` | 与后端 REST 通信、排行榜渲染 |

### 渲染管线（每帧）

```
renderer.render()
  ├─ drawSky()           天空渐变 + 星星
  ├─ drawFarMountains()  远景山脉（慢速视差）
  ├─ drawNearBuildings() 近景建筑（中速视差 + 窗户灯光）
  ├─ drawGround()        地面 + 滚动纹理
  ├─ drawCoins()         金币（旋转、拾取上浮动画）
  ├─ drawObstacles()     障碍物（尖刺、翅膀动画）
  └─ drawPlayer()        角色身体/头部/腿 + 阴影
```

### 视差滚动速度

| 层 | 速度比例 | 视觉效果 |
|----|---------|---------|
| 天空/星星 | 静止 | 固定背景 |
| 远景山脉 | ×0.1 | 缓慢平移 |
| 近景建筑 | ×0.3 | 中速平移 |
| 地面纹理 | ×1.0 | 全速滚动 |

## 游戏机制

### 操作

| 操作 | 键盘 | 手机 |
|------|------|------|
| 跳跃 | W / ↑ / 空格 | 点击 / 上滑 |
| 二段跳 | 空中再按跳跃 | 空中再次点击 |
| 下蹲滑铲 | S / ↓ | 下滑 |

### 障碍物

| 类型 | 外观 | 高度 | 躲避方式 |
|------|------|------|---------|
| 地面障碍 | 红色带刺方块 | 脚部 | 跳跃 / 二段跳 |
| 飞行障碍 | 橙色鸟（翅膀拍动） | 头部 | 下蹲滑铲 |

### 金币

- 从右侧飞入，成串 3~7 个
- 分布在三种高度：地面附近 / 跳跃高度 / 二段跳高度
- 拾取每个 +10 分，有上浮淡出的拾取动画

### 计分

| 来源 | 公式 | 说明 |
|------|------|------|
| 距离分 | `dt × speed × 0.05` | 持续累加，越快越多 |
| 金币分 | `金币数 × 10` | 拾取时立即增加 |

### 难度曲线

- 游戏速度从 300 像素/秒起步
- 每秒增加 8 像素/秒
- 障碍物间距随速度缩小（有下限）
- 偶尔连续出现两个地面障碍

## 配置项

`application.properties` 完整配置说明：

```properties
# 应用名
spring.application.name=justrun

# 数据库连接（部署时通过命令行覆盖）
spring.datasource.url=jdbc:mysql://localhost:3306/justrun?useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA
spring.jpa.hibernate.ddl-auto=update    # 启动时自动建表/更新表结构
spring.jpa.show-sql=true                # 控制台打印SQL（生产环境建议关闭）
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

生产环境建议额外配置：

```properties
spring.jpa.show-sql=false
server.port=80
```
