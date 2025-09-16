import * as XLSX from 'xlsx'
import { City, Salary } from './supabase'

export interface ParsedData {
  cities?: City[]
  salaries?: Salary[]
}

// 服务器端解析Excel文件
export function parseExcelBuffer(buffer: ArrayBuffer): ParsedData {
  try {
    const data = new Uint8Array(buffer)
    const workbook = XLSX.read(data, { type: 'array', cellText: false, cellDates: false })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    
    // 使用header: 1来获取原始数据，避免编码问题
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
    console.log('原始Excel数据:', rawData)
    
    if (rawData.length < 2) {
      throw new Error('Excel文件数据不足，需要至少包含表头和一行数据')
    }
    
    const headers = rawData[0] as string[]
    const dataRows = rawData.slice(1)
    
    console.log('表头:', headers)
    console.log('数据行:', dataRows)
    
    // 将数据转换为对象数组
    const jsonData = dataRows.map(row => {
      const obj: any = {}
      headers.forEach((header, index) => {
        obj[header] = (row as any[])[index] || ''
      })
      return obj
    })
    
    console.log('转换后的JSON数据:', jsonData)
    
    if (jsonData.length > 0) {
      const firstRow = jsonData[0] as any
      const headerKeys = Object.keys(firstRow)
      
      console.log('检测到的列名:', headerKeys)
      
      // 检查是否为城市数据（更灵活的匹配）
      const isCitiesData = headerKeys.some(key => 
        key.includes('city') || key.includes('城市') || 
        key.includes('year') || key.includes('年') ||
        key.includes('base') || key.includes('基数') ||
        key.includes('rate') || key.includes('比例')
      )
      
      if (isCitiesData) {
        console.log('识别为城市数据')
        const cities: City[] = jsonData.map((row: any) => {
          // 尝试多种可能的列名映射
          const cityName = row.city_name || row['城市名称'] || row['城市'] || row['city'] || 
                          headerKeys.find(key => key.includes('城市') || key.includes('city')) && row[headerKeys.find(key => key.includes('城市') || key.includes('city'))!] || ''
          
          const year = row.year || row['年份'] || row['年'] || 
                      headerKeys.find(key => key.includes('年')) && row[headerKeys.find(key => key.includes('年'))!] || ''
          
          const baseMin = parseInt(row.base_min || row['基数下限'] || row['下限'] || 
                         headerKeys.find(key => key.includes('下限')) && row[headerKeys.find(key => key.includes('下限'))!] || '0')
          
          const baseMax = parseInt(row.base_max || row['基数上限'] || row['上限'] || 
                         headerKeys.find(key => key.includes('上限')) && row[headerKeys.find(key => key.includes('上限'))!] || '0')
          
          const rate = parseFloat(row.rate || row['缴费比例'] || row['比例'] || 
                      headerKeys.find(key => key.includes('比例') || key.includes('rate')) && row[headerKeys.find(key => key.includes('比例') || key.includes('rate'))!] || '0')
          
          console.log('解析的城市数据:', { cityName, year, baseMin, baseMax, rate })
          
          return {
            id: 0,
            city_name: String(cityName).trim(),
            year: String(year).trim(),
            base_min: baseMin,
            base_max: baseMax,
            rate: rate
          }
        })
        
        console.log('最终城市数据:', cities)
        return { cities }
      }
      
      // 检查是否为工资数据
      const isSalariesData = headerKeys.some(key => 
        key.includes('employee') || key.includes('员工') || 
        key.includes('month') || key.includes('月') ||
        key.includes('salary') || key.includes('工资')
      )
      
      if (isSalariesData) {
        console.log('识别为工资数据')
        const salaries: Salary[] = jsonData.map((row: any) => {
          const id = parseInt(row.id || row['ID'] || row['序号'] || '0')
          
          const employeeId = row.employee_id || row['员工工号'] || row['工号'] || 
                            headerKeys.find(key => key.includes('工号')) && row[headerKeys.find(key => key.includes('工号'))!] || ''
          
          const employeeName = row.employee_name || row['员工姓名'] || row['姓名'] || 
                              headerKeys.find(key => key.includes('姓名')) && row[headerKeys.find(key => key.includes('姓名'))!] || ''
          
          const month = row.month || row['月份'] || row['月'] || 
                       headerKeys.find(key => key.includes('月')) && row[headerKeys.find(key => key.includes('月'))!] || ''
          
          const salaryAmount = parseInt(row.salary_amount || row['工资金额'] || row['工资'] || 
                              headerKeys.find(key => key.includes('工资')) && row[headerKeys.find(key => key.includes('工资'))!] || '0')
          
          return {
            id: id,
            employee_id: String(employeeId).trim(),
            employee_name: String(employeeName).trim(),
            month: String(month).trim(),
            salary_amount: salaryAmount
          }
        })
        
        console.log('最终工资数据:', salaries)
        return { salaries }
      }
      
      throw new Error(`无法识别的Excel文件格式。检测到的列名: ${headerKeys.join(', ')}`)
    } else {
      throw new Error('Excel文件为空')
    }
  } catch (error) {
    console.error('Excel解析错误:', error)
    throw new Error('解析Excel文件失败: ' + error)
  }
}

// 浏览器端解析Excel文件（保留原功能用于前端预览）
export function parseExcelFile(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer
        const result = parseExcelBuffer(buffer)
        resolve(result)
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => {
      reject(new Error('读取文件失败'))
    }
    
    reader.readAsArrayBuffer(file)
  })
}