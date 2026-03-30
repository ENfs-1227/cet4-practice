# CET-4 英语四级练习系统 - 用户认证功能说明

## 已实现功能

✅ **完整的用户认证系统**
- 用户注册（邮箱、用户名、密码）
- 用户登录（JWT token）
- 自动登录状态检查
- 退出登录

✅ **数据云同步**
- 学习进度保存到 PostgreSQL 数据库
- 多设备数据同步
- 离线支持（localStorage 缓存）
- 自动防抖同步（2秒延迟）

✅ **前端更新**
- 登录页面 (`/login`)
- 注册页面 (`/register`)
- 导航栏用户菜单（头像、用户名、下拉菜单）
- 受保护的路由（需要登录才能访问练习、考试等功能）
- 路由守卫（自动重定向未登录用户）

✅ **后端 API**
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户信息
- `GET /api/progress` - 获取学习进度
- `PUT /api/progress` - 保存学习进度
- `DELETE /api/progress` - 重置进度

---

## 快速开始

### 1. 配置并启动后端

```bash
cd backend

# (可选) 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置数据库
# 编辑 config.py 中的 DATABASE_URL，或设置环境变量 DATABASE_URL
# 例如：postgresql://username:password@localhost:5432/cet4_db

# 初始化数据库（创建表）
python init_db.py

# 启动后端服务器
python app.py
```

后端将在 http://localhost:5000 运行

**使用 SQLite（开发用）：**
修改 `backend/config.py`:
```python
SQLALCHEMY_DATABASE_URI = 'sqlite:///cet4.db'
```
然后运行 `python init_db.py` 和 `python app.py`

### 2. 启动前端

```bash
cd english-cet4-practice

# 确保已安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将在 http://localhost:5184 运行（Vite 会自动选择端口）

### 3. 测试功能

1. 打开浏览器访问 http://localhost:5184
2. 点击导航栏的「注册」按钮
3. 填写邮箱、用户名、密码进行注册
4. 注册成功后会自动登录，导航栏显示用户名
5. 尝试「背单词」、「题库练习」等功能
6. 完成一些练习后，查看「学习统计」
7. 点击用户菜单，选择「退出登录」
8. 重新登录，验证数据是否保留

---

## 项目结构

```
english-cet4-practice/
├── src/
│   ├── components/
│   │   └── UserMenu.vue          # 用户下拉菜单
│   ├── stores/
│   │   └── auth.js               # Pinia 认证状态管理
│   ├── services/
│   │   └── api.js                # Axios API 客户端
│   ├── utils/
│   │   ├── storage.js            # 本地存储 + 云同步
│   │   ├── questionManager.js    # 题库管理
│   │   └── vocabularyManager.js  # 词汇管理
│   ├── views/
│   │   ├── Login.vue             # 登录页
│   │   ├── Register.vue          # 注册页
│   │   ├── Home.vue
│   │   ├── Practice.vue
│   │   ├── Exam.vue
│   │   ├── WrongBook.vue
│   │   ├── Statistics.vue
│   │   └── VocabularyView.vue
│   ├── router.js                 # 路由 + 守卫
│   ├── App.vue                   # 主应用 + 导航栏
│   └── main.js                   # 应用入口
├── backend/
│   ├── app.py                    # Flask 应用
│   ├── models.py                 # 数据模型
│   ├── auth.py                   # 认证路由
│   ├── progress.py               # 进度同步路由
│   ├── config.py                 # 配置
│   ├── init_db.py                # 数据库初始化
│   ├── requirements.txt          # Python 依赖
│   └── setup.py                  # 自动设置脚本
├── vite.config.js                # Vite 配置（包含 API 代理）
└── package.json
```

---

## 数据同步策略

1. **用户登录时**：从后端拉取最新进度，覆盖本地 localStorage
2. **用户操作时**：立即更新 localStorage，2秒后自动同步到后端（防抖）
3. **用户登出时**：清除本地认证状态，保留数据（下次登录可恢复）
4. **冲突处理**：简单「最后写入获胜」策略

所有数据存储在 PostgreSQL 的 `user_progress` 表中（JSONB 格式），结构如下：
```json
{
  "user_records": [...],
  "wrong_questions": [...],
  "learning_stats": {...},
  "vocabulary_progress": {...}
}
```

---

## 故障排除

### 后端连接失败
- 确认后端服务器正在运行（http://localhost:5000）
- 检查 CORS 配置（已允许 localhost:5184）
- 查看后端日志是否有错误

### 前端无法访问 API
- 确认 `vite.config.js` 中的 proxy 配置正确
- 开发服务器需要重启才能应用配置更改
- 确保后端在同一网络或可访问

### 数据库错误
- PostgreSQL 是否安装并运行？
- 数据库是否存在？(`createdb cet4_db`)
- 用户权限是否正确？
- 检查 `config.py` 中的连接字符串

### 构建失败
- 运行 `npm install` 安装所有依赖
- 删除 `node_modules` 和 `package-lock.json` 后重新安装
- 检查 Node.js 版本（建议 18+）

---

## 安全说明（生产环境）

- 修改 `config.py` 中的 `SECRET_KEY` 和 `JWT_SECRET_KEY` 为强随机字符串
- 使用 HTTPS
- 启用 PostgreSQL 连接加密
- 添加速率限制防止暴力破解
- 考虑使用 HttpOnly cookies 存储 token（而非 localStorage）
- 添加输入验证（SQL 注入、XSS 防护）
- 定期备份数据库

---

## 后续改进建议

- [ ] 添加「记住我」功能（延长 token 有效期）
- [ ] 密码重置流程（邮箱验证）
- [ ] 邮箱验证新用户
- [ ] 用户个人资料编辑
- [ ] 数据导出/导入（JSON 格式）
- [ ] 离线模式 + 同步队列
- [ ] 更精细的冲突合并策略
- [ ] 第三方登录（微信、GitHub 等）
- [ ] 学习提醒和通知

---

## 技术支持

如有问题，请检查：
1. 后端日志：`python app.py` 的输出
2. 前端控制台：浏览器开发者工具 Console
3. 网络请求：开发者工具 Network 面板

---

**享受学习吧！科学备考，高效提分！** 📚✨
