# 五险一金计算器

一个基于 Next.js + Tailwind CSS + Supabase 的五险一金计算器Web应用，帮助企业快速计算员工的社保公积金缴费。

## 功能特性

- 📊 Excel文件数据上传（城市社保标准 + 员工工资数据）
- 🧮 自动计算五险一金缴费基数和公司应缴费用
- 📋 结果展示和查询
- 🏙️ 支持多城市扩展（目前支持佛山）
- 📱 响应式设计，支持移动端

## 技术栈

- **前端**: Next.js 15.5.3 + TypeScript
- **样式**: Tailwind CSS 4.0
- **数据库**: Supabase
- **文件处理**: XLSX.js

## 项目结构

```
├── src/
│   ├── app/
│   │   ├── api/           # API路由
│   │   ├── upload/        # 数据上传页面
│   │   ├── results/       # 结果查询页面
│   │   └── page.tsx       # 主页
│   ├── lib/
│   │   ├── supabase.ts    # Supabase配置
│   │   ├── excel-parser.ts # Excel解析
│   │   └── calculator.ts  # 计算逻辑
│   └── components/        # 组件目录
├── database-setup.sql     # 数据库建表脚本
└── claude.md             # 项目规划文档
```

## 快速开始

### 1. 环境准备

```bash
# 安装依赖
npm install
```

### 2. Supabase 配置

1. 在 [Supabase](https://supabase.com) 创建新项目
2. 在 SQL 编辑器中执行 `database-setup.sql` 脚本
3. 复制项目的 URL 和 anon key

### 3. 环境变量配置

创建 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 启动项目

```bash
npm run dev
```

访问 `http://localhost:3000` 查看应用。

## 使用说明

### 1. 数据上传

1. 访问"数据上传"页面
2. 上传城市社保标准Excel文件，包含字段：
   - 城市名称 (city_name)
   - 年份 (year)
   - 基数下限 (base_min)
   - 基数上限 (base_max) 
   - 缴费比例 (rate)

3. 上传员工工资数据Excel文件，包含字段：
   - 员工工号 (employee_id)
   - 员工姓名 (employee_name)
   - 月份 (month) - 格式：YYYYMM
   - 工资金额 (salary_amount)

### 2. 执行计算

点击"执行计算并存储结果"按钮，系统将：
1. 读取所有工资数据
2. 按员工分组计算年度月平均工资
3. 匹配对应年份的城市社保标准
4. 确定缴费基数（在上下限范围内）
5. 计算公司应缴费用
6. 存储到结果表

### 3. 查看结果

在"结果查询"页面查看：
- 员工姓名
- 年度月平均工资
- 最终缴费基数
- 公司缴纳金额
- 总计金额统计

## Excel文件格式示例

### 城市社保标准文件
| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山      | 2024 | 3958     | 23748    | 0.31 |

### 员工工资数据文件
| employee_id | employee_name | month  | salary_amount |
|-------------|---------------|--------|---------------|
| E001        | 张三          | 202401 | 8000          |
| E001        | 张三          | 202402 | 8200          |
| E002        | 李四          | 202401 | 12000         |

## 计算逻辑

1. **年度月平均工资**: 员工全年工资总额 ÷ 月份数
2. **缴费基数确定**:
   - 平均工资 < 基数下限 → 使用基数下限
   - 平均工资 > 基数上限 → 使用基数上限
   - 在范围内 → 使用平均工资
3. **公司缴费**: 缴费基数 × 缴费比例

## 部署

```bash
# 构建项目
npm run build

# 启动生产服务器
npm start
```

推荐部署到 Vercel:
1. 连接 GitHub 仓库
2. 配置环境变量
3. 自动部署

## 扩展功能

- [ ] 支持更多城市
- [ ] 批量Excel结果导出
- [ ] 历史记录管理
- [ ] 用户权限管理
- [ ] 数据图表展示

## 技术支持

如有问题，请查看：
- `claude.md` - 详细技术规划
- `database-setup.sql` - 数据库结构
- 项目源码注释

## 许可证

MIT License
