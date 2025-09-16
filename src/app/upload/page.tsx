'use client'

import { useState } from 'react'
import Link from 'next/link'

interface UploadResponse {
  success: boolean
  message: string
  type?: 'cities' | 'salaries'
}

export default function UploadPage() {
  const [uploading, setUploading] = useState(false)
  const [calculating, setCalculating] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info')

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload-data', {
        method: 'POST',
        body: formData,
      })

      const result: UploadResponse = await response.json()

      if (result.success) {
        setMessage(result.message)
        setMessageType('success')
      } else {
        setMessage(result.message)
        setMessageType('error')
      }
    } catch (error) {
      setMessage('上传失败，请检查网络连接')
      setMessageType('error')
    } finally {
      setUploading(false)
      // 重置文件输入
      event.target.value = ''
    }
  }

  const handleCalculate = async () => {
    setCalculating(true)
    setMessage('')

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
      })

      const result = await response.json()

      if (result.success) {
        setMessage(result.message)
        setMessageType('success')
      } else {
        setMessage(result.message)
        setMessageType('error')
      }
    } catch (error) {
      setMessage('计算失败，请检查网络连接')
      setMessageType('error')
    } finally {
      setCalculating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回首页
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            数据上传与操作
          </h1>
          <p className="text-lg text-gray-600">
            上传Excel文件并执行计算
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            messageType === 'success' ? 'bg-green-100 text-green-700 border border-green-200' :
            messageType === 'error' ? 'bg-red-100 text-red-700 border border-red-200' :
            'bg-blue-100 text-blue-700 border border-blue-200'
          }`}>
            {message}
          </div>
        )}

        <div className="space-y-8">
          {/* 文件上传区域 */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Excel文件上传
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 城市社保标准上传 */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                <div className="mb-4">
                  <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  城市社保标准
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  包含城市名、年份、基数上下限、缴费比例
                </p>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <span className={`inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ${
                    uploading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}>
                    {uploading ? '上传中...' : '选择文件'}
                  </span>
                </label>
              </div>

              {/* 员工工资数据上传 */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
                <div className="mb-4">
                  <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  员工工资数据
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  包含员工工号、姓名、月份、工资金额
                </p>
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <span className={`inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ${
                    uploading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}>
                    {uploading ? '上传中...' : '选择文件'}
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* 计算操作区域 */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              计算操作
            </h2>
            
            <div className="text-center">
              <p className="text-gray-600 mb-6">
                确保已上传城市社保标准和员工工资数据后，点击下方按钮执行计算
              </p>
              
              <button
                onClick={handleCalculate}
                disabled={calculating}
                className={`px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-lg font-semibold ${
                  calculating ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {calculating ? '计算中...' : '执行计算并存储结果'}
              </button>
            </div>
          </div>

          {/* 操作说明 */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              操作说明
            </h3>
            <ul className="space-y-2 text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-600">1.</span>
                先上传城市社保标准Excel文件（包含佛山的社保基数和缴费比例）
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">2.</span>
                再上传员工工资数据Excel文件（包含员工的月度工资信息）
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">3.</span>
                点击"执行计算"按钮，系统将自动计算每位员工的五险一金费用
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">4.</span>
                计算完成后，可在"结果查询"页面查看详细结果
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}