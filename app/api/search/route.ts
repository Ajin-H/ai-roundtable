import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { query, apiKey } = await request.json()

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      )
    }

    const key = apiKey || process.env.TAVILY_API_KEY
    if (!key) {
      return NextResponse.json(
        { error: 'Tavily API Key is required' },
        { status: 401 }
      )
    }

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

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Search request failed' },
        { status: res.status }
      )
    }

    const data = await res.json()
    return NextResponse.json({ results: data.results ?? [] })
  } catch (err) {
    console.error('Search API error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
