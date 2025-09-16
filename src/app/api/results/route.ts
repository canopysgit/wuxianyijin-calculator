import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('results')
      .select('*')
      .order('employee_name', { ascending: true })
    
    if (error) {
      return NextResponse.json(
        { success: false, message: '获取结果数据失败: ' + error.message },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: data || [],
      count: data?.length || 0
    })
    
  } catch (error) {
    console.error('获取结果数据错误:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '获取数据失败' 
      },
      { status: 500 }
    )
  }
}