import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST() {
  try {
    console.log('开始清理数据表...')
    
    // 清空salaries表
    const { error: salariesError } = await supabase
      .from('salaries')
      .delete()
      .neq('employee_id', '')
    
    // 清空results表
    const { error: resultsError } = await supabase
      .from('results')
      .delete()
      .gte('id', 0)
    
    if (salariesError) {
      console.error('清空salaries表失败:', salariesError)
      return NextResponse.json(
        { success: false, message: '清空salaries表失败: ' + salariesError.message },
        { status: 500 }
      )
    }
    
    if (resultsError) {
      console.error('清空results表失败:', resultsError)
      return NextResponse.json(
        { success: false, message: '清空results表失败: ' + resultsError.message },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: '数据表已清空，可以重新上传数据'
    })
    
  } catch (error) {
    console.error('清理数据过程出错:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '清理数据失败' 
      },
      { status: 500 }
    )
  }
}