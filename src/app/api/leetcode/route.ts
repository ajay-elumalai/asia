import { NextResponse } from 'next/server';

const LC_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile { ranking realName countryName }
      submitStatsGlobal {
        acSubmissionNum { difficulty count submissions }
        totalSubmissionNum { difficulty count submissions }
      }
      tagProblemCounts {
        fundamental { tagName tagSlug problemsSolved }
        intermediate { tagName tagSlug problemsSolved }
        advanced { tagName tagSlug problemsSolved }
      }
      userCalendar { streak totalActiveDays submissionCalendar }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
    }
    userContestRankingHistory(username: $username) {
      attended
      rating
      ranking
      contest { title startTime }
    }
    recentSubmissionList(username: $username, limit: 50) {
      id
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
    problemsetQuestionList: questionList(categorySlug: "", limit: 300, skip: 0, filters: {}) {
      questions: data {
        frontendQuestionId: questionFrontendId
        title
        titleSlug
        difficulty
        topicTags { name slug }
      }
    }
  }
`;

export async function POST(req: Request) {
  try {
    const { handle } = await req.json();
    if (!handle) return NextResponse.json({ error: 'Handle is required' }, { status: 400 });

    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0',
      },
      body: JSON.stringify({ query: LC_QUERY, variables: { username: handle } }),
    });

    const json = await res.json();
    if (!json.data?.matchedUser) {
      return NextResponse.json({ error: 'LeetCode user not found' }, { status: 404 });
    }
    return NextResponse.json(json.data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'LeetCode GraphQL error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
