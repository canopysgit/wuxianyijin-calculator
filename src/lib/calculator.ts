import { supabase, Salary, City, Result } from './supabase'

interface EmployeeAverage {
  employee_name: string
  avg_salary: number
  year: string
}

export async function calculateAndStoreResults(): Promise<{ success: boolean; message: string; data?: Result[] }> {
  try {
    // 1. 获取所有工资数据
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*')
    
    if (salariesError) {
      throw new Error('获取工资数据失败: ' + salariesError.message)
    }
    
    if (!salaries || salaries.length === 0) {
      return { success: false, message: '没有找到工资数据' }
    }
    
    // 2. 按员工姓名分组，计算年度月平均工资
    const employeeAverages: EmployeeAverage[] = []
    const employeeGroups = salaries.reduce((groups, salary) => {
      const key = salary.employee_name
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(salary)
      return groups
    }, {} as Record<string, Salary[]>)
    
    for (const [employeeName, employeeSalaries] of Object.entries(employeeGroups)) {
      const totalSalary = employeeSalaries.reduce((sum, s) => sum + s.salary_amount, 0)
      const avgSalary = totalSalary / employeeSalaries.length
      
      // 提取年份（取第一条记录的年份）
      const year = employeeSalaries[0].month.substring(0, 4)
      
      employeeAverages.push({
        employee_name: employeeName,
        avg_salary: avgSalary,
        year
      })
    }
    
    // 3. 获取佛山的社保标准（按年份匹配）
    const results: Result[] = []
    
    for (const employee of employeeAverages) {
      const { data: cities, error: citiesError } = await supabase
        .from('cities')
        .select('*')
        .eq('city_name', '佛山')
        .eq('year', employee.year)
        .single()
      
      if (citiesError || !cities) {
        console.warn(`未找到${employee.year}年佛山的社保标准，跳过员工: ${employee.employee_name}`)
        continue
      }
      
      // 4. 确定缴费基数
      let contributionBase: number
      if (employee.avg_salary < cities.base_min) {
        contributionBase = cities.base_min
      } else if (employee.avg_salary > cities.base_max) {
        contributionBase = cities.base_max
      } else {
        contributionBase = employee.avg_salary
      }
      
      // 5. 计算公司应缴费用
      const companyFee = contributionBase * cities.rate
      
      results.push({
        id: 0, // 数据库会自动生成
        employee_name: employee.employee_name,
        avg_salary: employee.avg_salary,
        contribution_base: contributionBase,
        company_fee: companyFee
      })
    }
    
    if (results.length === 0) {
      return { success: false, message: '没有有效的计算结果' }
    }
    
    // 6. 清空旧结果并存储新结果
    const { error: deleteError } = await supabase
      .from('results')
      .delete()
      .gte('id', 0) // 删除所有记录
    
    if (deleteError) {
      console.warn('清空旧结果时出错:', deleteError.message)
    }
    
    const { data: insertedResults, error: insertError } = await supabase
      .from('results')
      .insert(results.map(r => ({
        employee_name: r.employee_name,
        avg_salary: r.avg_salary,
        contribution_base: r.contribution_base,
        company_fee: r.company_fee
      })))
      .select()
    
    if (insertError) {
      throw new Error('存储计算结果失败: ' + insertError.message)
    }
    
    return {
      success: true,
      message: `成功计算并存储了 ${results.length} 名员工的社保数据`,
      data: insertedResults
    }
    
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '计算过程中发生未知错误'
    }
  }
}