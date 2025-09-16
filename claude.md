# 五险一金计算器 Web 应用项目规划

## 项目概述

**项目名称：** 五险一金计算器
**项目目标：** 构建一个基于员工工资数据和城市社保标准的五险一金计算器Web应用，计算公司为员工应缴纳的社保公积金费用

## 技术栈

- **前端框架：** Next.js
- **UI/样式：** Tailwind CSS  
- **数据库/后端：** Supabase
- **文件处理：** Excel 文件上传和解析

## 数据库设计 (Supabase)

### 1. cities (城市社保标准表)
```sql
- id (主键, int, auto-increment)
- city_name (城市名, text) - 目前支持"佛山"，后续可扩展其他城市
- year (年份, text) - 格式："2024"、"2025"等
- base_min (社保基数下限, int)
- base_max (社保基数上限, int) 
- rate (综合缴纳比例, float) - 例如：0.15 表示15%
```

### 2. salaries (员工工资表)
```sql
- employee_id (员工工号, 主键, text)
- employee_name (员工姓名, text)
- month (年份月份, text) - 格式："202401"、"202402"等
- salary_amount (该月工资金额, int)
```

### 3. results (计算结果表)
```sql
- id (主键, int, auto-increment)
- employee_name (员工姓名, text)
- avg_salary (年度月平均工资, float)
- contribution_base (最终缴费基数, float)
- company_fee (公司缴纳金额, float)
```

## 核心业务逻辑

### 计算流程
1. **数据读取：** 从 `salaries` 表读取所有员工工资数据
2. **数据分组：** 按 `employee_name` 分组，计算每位员工的年度月平均工资
3. **获取标准：** 从 `cities` 表获取佛山的社保标准（year字段与工资数据的YYYY部分匹配）
4. **基数确定：** 对比员工平均工资与基数上下限
   - 低于 `base_min` → 使用 `base_min`
   - 高于 `base_max` → 使用 `base_max`  
   - 在区间内 → 使用平均工资本身
5. **费用计算：** 最终缴费基数 × rate = 公司应缴纳金额
6. **结果存储：** 将计算结果存入 `results` 表

### 年份匹配逻辑
- salaries.month 格式："202401" → 提取年份 "2024"
- cities.year 格式："2024" 
- 匹配规则：month的前4位 = cities.year

## 前端页面架构

### 1. 主页 (/)
**功能定位：** 应用入口和导航中枢

**页面布局：**
- 页面标题：五险一金计算器
- 两个功能卡片（Card）并排或垂直排列
- 卡片1："数据上传" - 点击跳转到 `/upload`
- 卡片2："结果查询" - 点击跳转到 `/results`

**设计要求：**
- 使用 Tailwind CSS 实现简洁现代的卡片设计
- 卡片具有hover效果
- 响应式布局

### 2. 数据上传页 (/upload)
**功能定位：** 后台操作控制面板

**页面功能：**
- **Excel文件上传区域：**
  - 城市社保标准文件上传 (cities数据)
  - 员工工资数据文件上传 (salaries数据)
  - 文件格式验证和预览
- **操作按钮：**
  - "上传数据到数据库" - 解析Excel并存入Supabase
  - "执行计算并存储结果" - 触发核心计算逻辑

**技术实现：**
- 使用文件上传组件
- Excel解析库处理文件内容
- 与Supabase API交互

### 3. 结果查询页 (/results)
**功能定位：** 计算结果展示

**页面功能：**
- 自动从 `results` 表加载所有计算结果
- 表格展示结果数据
- 表头：员工姓名、年度月平均工资、最终缴费基数、公司缴纳金额

**设计要求：**
- 使用Tailwind CSS实现清晰的表格样式
- 数据格式化显示（金额保留2位小数）
- 响应式表格设计

## 开发任务清单 (Todo List)

### 阶段一：项目初始化
1. 创建Next.js项目并配置Tailwind CSS
2. 配置Supabase连接和环境变量
3. 创建项目基础目录结构

### 阶段二：数据库设置
4. 在Supabase中创建 cities 数据表
5. 在Supabase中创建 salaries 数据表  
6. 在Supabase中创建 results 数据表
7. 配置数据库权限和RLS策略

### 阶段三：核心功能开发
8. 实现Excel文件上传和解析功能
9. 开发数据导入API（cities和salaries表）
10. 实现核心计算逻辑函数
11. 开发计算触发API和结果存储功能

### 阶段四：前端页面开发
12. 创建主页布局和导航卡片
13. 开发数据上传页面UI和功能
14. 开发结果查询页面和表格展示
15. 实现页面路由和导航

### 阶段五：集成测试与优化
16. 端到端功能测试
17. 错误处理和用户反馈
18. 性能优化和代码重构
19. 响应式设计适配
20. 部署准备和文档完善

## 关键技术考虑

### Excel文件处理
- 使用 `xlsx` 或 `exceljs` 库解析Excel文件
- 数据验证和错误处理
- 支持.xlsx和.xls格式

### 数据验证
- 上传文件格式验证
- 数据字段完整性检查
- 年份匹配验证

### 错误处理
- 文件上传失败处理
- 数据库操作异常处理
- 计算过程错误提示

### 扩展性设计
- 城市数据结构支持多城市扩展
- 计算逻辑可配置化
- 模块化代码结构便于维护

## 项目文件结构

```
shengcaipeixun/
├── pages/
│   ├── index.js          # 主页
│   ├── upload.js         # 数据上传页
│   └── results.js        # 结果查询页
├── components/
│   ├── Layout.js         # 布局组件
│   ├── Card.js           # 卡片组件
│   ├── FileUpload.js     # 文件上传组件
│   └── ResultTable.js    # 结果表格组件
├── lib/
│   ├── supabase.js       # Supabase配置
│   ├── excel-parser.js   # Excel解析工具
│   └── calculator.js     # 核心计算逻辑
├── api/
│   ├── upload-data.js    # 数据上传API
│   ├── calculate.js      # 计算触发API
│   └── results.js        # 结果查询API
└── styles/
    └── globals.css       # 全局样式
```

## 数据流程图

```
Excel文件上传 → 解析数据 → 存入Supabase → 触发计算 → 存储结果 → 前端展示
```

这个项目规划涵盖了从数据库设计到前端实现的完整开发流程，确保了功能的完整性和扩展性。