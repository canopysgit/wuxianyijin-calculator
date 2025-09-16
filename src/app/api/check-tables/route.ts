import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // 检查cities表
    const { data: citiesData, error: citiesError } = await supabase
      .from('cities')
      .select('count', { count: 'exact', head: true })
    
    // 检查salaries表
    const { data: salariesData, error: salariesError } = await supabase
      .from('salaries')
      .select('count', { count: 'exact', head: true })
    
    // 检查results表
    const { data: resultsData, error: resultsError } = await supabase
      .from('results')
      .select('count', { count: 'exact', head: true })
    
    const tablesStatus = {
      cities: !citiesError ? 'exists' : citiesError.message,
      salaries: !salariesError ? 'exists' : salariesError.message,
      results: !resultsError ? 'exists' : resultsError.message
    }
    
    return NextResponse.json({
      success: true,
      tables: tablesStatus,
      allTablesExist: !citiesError && !salariesError && !resultsError
    })
    
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '检查表结构失败' 
      },
      { status: 500 }
    )
  }
}