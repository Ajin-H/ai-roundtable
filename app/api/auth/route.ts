import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { password } = await request.json()

  if (password === process.env.ACCESS_PASSWORD) {
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ ok: false, error: '密码错误' }, { status: 401 })
}
