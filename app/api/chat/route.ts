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

    // Phase 1: Non-streaming call with tools to detect search intent
    const phase1Response = await client.chat.completions.create({
      model,
      messages,
      stream: false,
      tools: enableSearch ? [SEARCH_TOOL] : undefined,
      max_tokens: 4096,
    })

    const choice = phase1Response.choices?.[0]
    const toolCalls = choice?.finish_reason === 'tool_calls' ? choice.message.tool_calls : null

    // Phase 2: If tool call detected, perform search and rebuild context
    let finalMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]
    let searchQuery: string | null = null

    if (toolCalls && toolCalls.length > 0) {
      const searchToolCall = toolCalls.find(
        (tc) => tc.function.name === 'web_search'
      )

      if (searchToolCall?.function.arguments) {
        try {
          const args = JSON.parse(searchToolCall.function.arguments)
          const query = args.query

          if (query) {
            searchQuery = query
            const searchResults = await performSearch(query, tavilyKey)

            finalMessages = [
              ...messages,
              { role: 'assistant' as const, content: null, tool_calls: toolCalls },
              {
                role: 'tool' as const,
                tool_call_id: searchToolCall.id,
                content: searchResults
                  ? `搜索结果 (${query}):\n${searchResults}\n\n请基于以上搜索结果用中文回答。如果搜索结果为空或无关，请使用自身知识回答。`
                  : `未获取到搜索结果，请使用自身知识回答。`,
              },
            ]
          } else {
            finalMessages = [...messages]
          }
        } catch {
          finalMessages = [...messages]
        }
      } else {
        finalMessages = [...messages]
      }
    } else {
      finalMessages = [...messages]
    }

    // Phase 3: Streaming call with final context (no tools needed now)
    const stream = await client.chat.completions.create({
      model,
      messages: finalMessages,
      stream: true,
      max_tokens: 4096,
    })

    // Stream response back to client
    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          // Emit search metadata before content
          if (searchQuery) {
            controller.enqueue(
              encoder.encode(`1:${JSON.stringify(searchQuery)}\n`)
            )
          }
          for await (const chunk of stream) {
            const delta = chunk.choices?.[0]?.delta
            if (delta?.content) {
              const payload = JSON.stringify(delta.content)
              controller.enqueue(encoder.encode(`0:${payload}\n`))
            }
          }
          controller.enqueue(encoder.encode('3:0\n'))
          controller.close()
        } catch {
          if (searchQuery) {
            controller.enqueue(
              encoder.encode(`1:${JSON.stringify(searchQuery)}\n`)
            )
          }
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

/**
 * Perform web search via Tavily API
 * Uses the client-provided tavilyKey, falls back to env var
 */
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
