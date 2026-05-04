import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export const runtime = 'edge'

const SEARCH_TOOL: OpenAI.Chat.Completions.ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'web_search',
    description: '当需要查询实时信息、新闻、数据或不确定的事实时，调用此工具进行网络搜索',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '搜索关键词，简洁明确',
        },
      },
      required: ['query'],
    },
  },
}

const PROVIDER_BASE_URLS: Record<string, string> = {
  deepseek: 'https://api.deepseek.com/v1',
  qianwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  openai: 'https://api.openai.com/v1',
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { messages, provider, model, apiKey, enableSearch, tavilyKey } = body

    if (!apiKey) {
      return NextResponse.json(
        { error: '需要 API 密钥' },
        { status: 401 }
      )
    }

    const baseURL = PROVIDER_BASE_URLS[provider]
    if (!baseURL) {
      return NextResponse.json(
        { error: `未知供应商: ${provider}` },
        { status: 400 }
      )
    }

    const client = new OpenAI({ apiKey, baseURL })

    // Single streaming call with tools
    const stream = await client.chat.completions.create({
      model,
      messages,
      stream: true,
      tools: enableSearch ? [SEARCH_TOOL] : undefined,
      max_tokens: 4096,
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          let toolCallName = ''
          let toolCallArgs = ''
          let toolCallId = ''
          let fullContent = ''

          for await (const chunk of stream) {
            const delta = chunk.choices?.[0]?.delta

            // Accumulate tool call
            if (delta?.tool_calls?.[0]) {
              const tc = delta.tool_calls[0]
              if (tc.id) toolCallId = tc.id
              if (tc.function?.name) toolCallName = tc.function.name
              if (tc.function?.arguments) toolCallArgs += tc.function.arguments
            }

            // Stream content
            if (delta?.content) {
              fullContent += delta.content
              const payload = JSON.stringify(delta.content)
              controller.enqueue(encoder.encode(`0:${payload}\n`))
            }
          }

          // If tool call detected, perform search and follow up
          if (toolCallName === 'web_search' && toolCallArgs) {
            try {
              const args = JSON.parse(toolCallArgs)
              const query = args.query
              if (!query) {
                controller.enqueue(
                  encoder.encode(`0:${JSON.stringify('\n\n[搜索参数异常，请重试]')}\n`)
                )
              } else {
                const hasSearchKey = !!(tavilyKey || process.env.TAVILY_API_KEY)
                if (hasSearchKey) {
                  controller.enqueue(encoder.encode(`1:${JSON.stringify(query)}\n`))
                }

                const searchResults = await performSearch(query, tavilyKey)

                const followUpMessages = [
                  ...messages,
                  {
                    role: 'assistant' as const,
                    content: fullContent || null,
                    tool_calls: [
                      {
                        id: toolCallId,
                        type: 'function' as const,
                        function: {
                          name: toolCallName,
                          arguments: toolCallArgs,
                        },
                      },
                    ],
                  },
                  {
                    role: 'tool' as const,
                    tool_call_id: toolCallId,
                    content: searchResults
                      ? `搜索结果 (${query}):\n${searchResults}\n\n请基于以上搜索结果用中文回答。`
                      : `未获取到搜索结果，请使用自身知识回答。`,
                  },
                ]

                const followUp = await client.chat.completions.create({
                  model,
                  messages: followUpMessages,
                  stream: true,
                  max_tokens: 4096,
                })

                for await (const chunk of followUp) {
                  const delta = chunk.choices?.[0]?.delta
                  if (delta?.content) {
                    const payload = JSON.stringify(delta.content)
                    controller.enqueue(encoder.encode(`0:${payload}\n`))
                  }
                }
              }
            } catch {
              controller.enqueue(
                encoder.encode(`0:${JSON.stringify('\n\n[搜索处理失败，请重试]')}\n`)
              )
            }
          }

          controller.enqueue(encoder.encode('3:0\n'))
          controller.close()
        } catch {
          controller.enqueue(
            encoder.encode(`0:${JSON.stringify('\n\n[输出中断，请重试]')}\n`)
          )
          controller.enqueue(encoder.encode('3:0\n'))
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('Chat API error:', err)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

async function performSearch(
  query: string,
  tavilyKey?: string
): Promise<string | null> {
  const key = tavilyKey || process.env.TAVILY_API_KEY
  if (!key) return null

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: key,
        query,
        max_results: 5,
        search_depth: 'advanced',
      }),
    })

    if (!res.ok) return null

    const data = await res.json()
    if (!data.results?.length) return null

    return data.results
      .map(
        (r: { title: string; content: string; url?: string }) =>
          `- ${r.title}${r.url ? ` (${r.url})` : ''}: ${r.content}`
      )
      .join('\n')
  } catch {
    return null
  }
}
