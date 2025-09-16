-- 五险一金计算器数据库设置脚本
-- 请在Supabase SQL编辑器中执行以下脚本来创建所需的数据表

-- 1. 创建cities表（城市社保标准）
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    city_name TEXT NOT NULL,
    year TEXT NOT NULL,
    base_min INTEGER NOT NULL,
    base_max INTEGER NOT NULL,
    rate FLOAT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. 创建salaries表（员工工资数据）
CREATE TABLE salaries (
    id INTEGER PRIMARY KEY,
    employee_id TEXT NOT NULL,
    employee_name TEXT NOT NULL,
    month TEXT NOT NULL,
    salary_amount INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. 创建results表（计算结果）
CREATE TABLE results (
    id SERIAL PRIMARY KEY,
    employee_name TEXT NOT NULL,
    avg_salary FLOAT NOT NULL,
    contribution_base FLOAT NOT NULL,
    company_fee FLOAT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. 创建索引以提高查询性能
CREATE INDEX idx_cities_city_year ON cities(city_name, year);
CREATE INDEX idx_salaries_employee ON salaries(employee_name);
CREATE INDEX idx_results_employee ON results(employee_name);

-- 5. 设置行级安全策略（RLS）- 允许所有操作（适用于演示环境）
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 允许所有用户对cities表的所有操作
CREATE POLICY "Allow all operations on cities" ON cities
    FOR ALL USING (true) WITH CHECK (true);

-- 允许所有用户对salaries表的所有操作
CREATE POLICY "Allow all operations on salaries" ON salaries
    FOR ALL USING (true) WITH CHECK (true);

-- 允许所有用户对results表的所有操作
CREATE POLICY "Allow all operations on results" ON results
    FOR ALL USING (true) WITH CHECK (true);

-- 插入示例数据（可选）
-- 佛山2024年社保标准示例
INSERT INTO cities (city_name, year, base_min, base_max, rate) VALUES
('佛山', '2024', 3958, 23748, 0.31);

-- 注意：rate 0.31 表示31%的综合缴费比例
-- 实际包含：养老保险(16%) + 医疗保险(6%) + 失业保险(0.5%) + 工伤保险(0.2%) + 生育保险(0.3%) + 住房公积金(8%) = 31%

-- 6. 数据管理SQL语句（按需使用）
-- 清空results表的所有计算结果
-- DELETE FROM results;

-- 清空results表并重置自增ID序列（推荐用于完全重新开始）
-- TRUNCATE TABLE results RESTART IDENTITY;

-- 清空salaries表的所有工资数据
-- DELETE FROM salaries;

-- 清空cities表的所有城市标准数据
-- DELETE FROM cities;

-- 清空所有表的数据（谨慎使用 - 用于完全重置系统）
-- DELETE FROM results;
-- DELETE FROM salaries; 
-- DELETE FROM cities;