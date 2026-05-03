import { NextResponse } from 'next/server'

const PROVIDER_BASE_URLS: Record<string, string> = {
  deepseek: 'https://api.deepseek.com/v1',
  qianwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  openai: 'https://api.openai.com/v1',
}

export async function POST(request: Request) {
  try {
    const { provider, apiKey } = await request.json()

    if (!apiKey) {
      return NextResponse.json({ ok: false, error: '密钥为空' }, { status: 400 })
    }

    if (!provider) {
      return NextResponse.json({ ok: false, error: '供应商为空' }, { status: 400 })
    }

    switch (provider) {
      case 'openai':
      case 'deepseek':
      case 'qianwen': {
        const baseURL = PROVIDER_BASE_URLS[provider]
        const res = await fetch(`${baseURL}/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
        })

        if (res.ok) {
          return NextResponse.json({ ok: true })
        }
        if (res.status === 401) {
          return NextResponse.json({ ok: false, error: '密钥无效（401）' })
        }
        return NextResponse.json({ ok: false, error: `请求失败（${res.status}）` })
      }

      case 'tavily': {
        const res = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: apiKey,
            query: 'test',
            max_results: 1,
          }),
        })

        if (res.ok) {
          return NextResponse.json({ ok: true })
        }
        if (res.status === 401) {
          return NextResponse.json({ ok: false, error: '密钥无效（401）' })
        }
        return NextResponse.json({ ok: false, error: `请求失败（${res.status}）` })
      }

      default:
        return NextResponse.json({ ok: false, error: `未知供应商: ${provider}` }, { status: 400 })
    }
  } catch (err) {
    console.error('Test key error:', err)
    return NextResponse.json({ ok: false, error: '网络错误，无法连接' }, { status: 500 })
  }
}
