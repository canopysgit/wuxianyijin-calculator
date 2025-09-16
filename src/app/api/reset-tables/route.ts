import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST() {
  try {
    console.log('开始重建数据表...')
    
    // 删除现有的salaries表
    const { error: dropError } = await supabase.rpc('exec_sql', {
      sql: 'DROP TABLE IF EXISTS salaries CASCADE;'
    })
    
    if (dropError) {
      console.error('删除salaries表失败:', dropError)
    }
    
    // 重新创建salaries表
    const { error: createError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE salaries (
          id SERIAL PRIMARY KEY,
          employee_id TEXT NOT NULL,
          employee_name TEXT NOT NULL,
          month TEXT NOT NULL,
          salary_amount INTEGER NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
          UNIQUE(employee_id, month)
        );
      `
    })
    
    if (createError) {
      console.error('创建salaries表失败:', createError)
      return NextResponse.json(
        { success: false, message: '重建表失败: ' + createError.message },
        { status: 500 }
      )
    }
    
    // 重新设置RLS策略
    const { error: rlsError } = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Allow all operations on salaries" ON salaries
          FOR ALL USING (true) WITH CHECK (true);
      `
    })
    
    if (rlsError) {
      console.error('设置RLS策略失败:', rlsError)
    }
    
    return NextResponse.json({
      success: true,
      message: 'salaries表已成功重建，现在支持多月数据'
    })
    
  } catch (error) {
    console.error('重建表过程出错:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '重建表失败' 
      },
      { status: 500 }
    )
  }
}