import { NextResponse } from 'next/server'
import { calculateAndStoreResults } from '@/lib/calculator'

export async function POST() {
  try {
    const result = await calculateAndStoreResults()
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        data: result.data
      })
    } else {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('计算过程出错:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : '计算过程中发生未知错误' 
      },
      { status: 500 }
    )
  }
}