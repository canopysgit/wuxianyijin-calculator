import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { parseExcelBuffer } from '@/lib/excel-parser'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { success: false, message: '请选择要上传的文件' },
        { status: 400 }
      )
    }
    
    // 获取文件内容并解析Excel文件
    const arrayBuffer = await file.arrayBuffer()
    const parsedData = parseExcelBuffer(arrayBuffer)
    
    // 根据解析结果存储到对应的表
    if (parsedData.cities) {
      // 存储城市数据
      const { data, error } = await supabase
        .from('cities')
        .insert(parsedData.cities.map(city => ({
          city_name: city.city_name,
          year: city.year,
          base_min: city.base_min,
          base_max: city.base_max,
          rate: city.rate
        })))
        .select()
      
      if (error) {
        return NextResponse.json(
          { success: false, message: '存储城市数据失败: ' + error.message },
          { status: 500 }
        )
      }
      
      return NextResponse.json({
        success: true,
        message: `成功上传 ${data.length} 条城市数据`,
        data: data,
        type: 'cities'
      })
    }
    
    if (parsedData.salaries) {
      // 直接插入数据（现在使用手动指定的ID，不会有冲突）
      const { data, error } = await supabase
        .from('salaries')
        .insert(parsedData.salaries.map(salary => ({
          id: salary.id,
          employee_id: salary.employee_id,
          employee_name: salary.employee_name,
          month: salary.month,
          salary_amount: salary.salary_amount
        })))
        .select()
      
      if (error) {
        return NextResponse.json(
          { success: false, message: '存储工资数据失败: ' + error.message },
          { status: 500 }
        )
      }
      
      return NextResponse.json({
        success: true,
        message: `成功上传 ${data.length} 条工资数据`,
        data: data,
        type: 'salaries'
      })
    }
    
    return NextResponse.json(
      { success: false, message: '无法识别的文件格式' },
      { status: 400 }
    )
    
  } catch (error) {
    console.error('上传数据错误:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '上传失败，请检查文件格式' 
      },
      { status: 500 }
    )
  }
}