import { NextResponse } from 'next/server';
import { resolveTopicStudy } from '@/utils/topicResolver';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get('tag') || 'implementation';
  const lesson = resolveTopicStudy(tag);
  return NextResponse.json(lesson);
}
