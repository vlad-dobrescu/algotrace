import type { ProblemConfig } from '../../src/core/problem.ts';

const stream = (n: number, rand: () => number) => {
  const ops = ['Twitter'];
  const args: number[][] = [[]];
  for (let u = 2; u <= 5; u++) { ops.push('follow'); args.push([1, u]); }
  for (let i = 0; i < n; i++) { ops.push('postTweet'); args.push([1 + Math.floor(rand() * 5), i]); }
  ops.push('getNewsFeed'); args.push([1]);
  return { ops: JSON.stringify(ops), args: JSON.stringify(args) };
};

export default {
  id: 355,
  slug: 'design-twitter',
  title: 'Design Twitter',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  driver: 'obj = Twitter()\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]',
  inputs: [{ name: 'ops', kind: 'value' }, { name: 'args', kind: 'value' }],
  output: 'value',
  examples: [
    {
      label: 'Example 1',
      args: { ops: '["Twitter","postTweet","getNewsFeed","follow","postTweet","getNewsFeed","unfollow","getNewsFeed"]', args: '[[],[1,5],[1],[1,2],[2,6],[1],[1,2],[1]]' },
      expected: '[null,null,[5],null,null,[6,5],null,[5]]',
    },
    {
      label: 'Merging feeds',
      args: { ops: '["Twitter","postTweet","postTweet","postTweet","postTweet","follow","follow","getNewsFeed"]', args: '[[],[1,11],[2,21],[3,31],[1,12],[1,2],[1,3],[1]]' },
      expected: '[null,null,null,null,null,null,null,[12,31,21,11]]',
    },
  ],
  explain: {
    summary: 'Design a small Twitter: users post tweets, follow and unfollow each other, and `getNewsFeed(user)` returns the 10 most recent tweet ids from the user and everyone they follow, newest first.',
    steps: [
      '**A global clock.** `count` decreases with every post, so a smaller count means a newer tweet. Using negative counts lets the min-heap pop the newest tweet first.',
      '**Per-user data.** `tweetMap[user]` lists that user\'s `[count, tweetId]` in posting order (newest at the end). `followMap[user]` is the set of users they follow. `defaultdict` creates an empty list or set on first use.',
      '**The feed is a merge of k sorted lists.** Each followee\'s tweets are sorted by time. Put each followee\'s newest tweet in a heap together with where to continue (`index - 1`).',
      '**Pop, then refill from the same user.** Pop the newest tweet overall; if that user has an older tweet, push it. Stop after 10 tweets. Only the 10 needed tweets (plus one per followee) ever enter the heap.',
      'A user always sees their own tweets, so they are added to their own follow set.',
    ],
    example: 'In "Merging feeds", user 1 follows 2 and 3. Tweets in time order: 11 (u1), 21 (u2), 31 (u3), 12 (u1). The heap starts with each user\'s newest: 12, 21, 31. Pop 12, push 11; pop 31; pop 21; pop 11. Feed: `[12,31,21,11]`.',
    time: 'O(1) to post or follow. getNewsFeed is O(f + 10 log f) for f followees: f pushes, then at most 10 pops and pushes.',
    space: 'O(total tweets + total follow pairs).',
    watch: ['Each heap entry is [count, tweetId, user, next index]; the root is the newest unread tweet.'],
  },
  patterns: ['Heap', 'Hash map', 'Design', 'Merge k sorted lists'],
  hints: [
    'How do you know which of two tweets is newer?',
    'A global timestamp that changes with every post. Where should each user\'s tweets be stored?',
    'Each user\'s tweets form a time-sorted list. The feed is the first 10 elements of the merge of those lists: use a heap with one entry per followee, refilled from the same user after each pop.',
  ],
  interview: {
    clarify: ['Can a user follow themselves or follow twice? (harmless)', 'Does the feed include the user\'s own tweets? (yes)', 'Feed size 10? (yes)'],
    edgeCases: ['A user with no tweets and no followees (empty feed)', 'Unfollowing someone not followed', 'Fewer than 10 tweets in total'],
    bruteForce: 'Collect every tweet of the user and their followees, sort by time, take 10: O(T log T) per feed.',
    optimize: 'The per-user lists are already sorted, so a heap merge reads only about 10 + f tweets: O(f + 10 log f).',
    followUps: ['Keep only the last 10 tweets per user.', 'Precompute feeds on post (fan-out on write) for users with few followers.'],
  },
  complexity: { time: 'O(f + 10 log f)', space: 'O(n)' },
  scale: { inputs: { random: (n, r) => stream(n, r) }, note: 'n tweets from 5 users, then one feed: the feed cost stays flat while posting is O(1) each.' },
  view: { hide: ['ops', 'args'] },
  notes: [
    { match: 'self.count = 0', text: 'Global clock; decreases with every post so newer = smaller.' },
    { match: 'self.tweetMap = defaultdict(list)', text: 'User -> their [count, tweetId] list, oldest first.' },
    { match: 'self.followMap = defaultdict(set)', text: 'User -> the set of users they follow.' },
    { match: 'self.tweetMap[userId].append(', text: 'Record the tweet with its time.' },
    { match: 'self.count -= 1', text: 'Advance the clock.' },
    { match: 'res = []', text: 'The feed.' },
    { match: 'minHeap = []', text: 'The newest unread tweet of each followee.' },
    { match: 'self.followMap[userId].add(userId)', text: 'A user sees their own tweets too.' },
    { match: 'for followeeId in self.followMap[userId]', text: 'Each user in the feed.' },
    { match: 'if followeeId in self.tweetMap', text: 'Have they tweeted?' },
    { match: 'index = len(self.tweetMap[followeeId]) - 1', text: 'Their newest tweet is the last one.' },
    { match: 'count, tweetId = self.tweetMap[followeeId][index]', text: 'Read the tweet at that index.' },
    { match: 'heapq.heappush(minHeap, [count, tweetId, followeeId, index - 1])', text: 'Into the heap, with where this user\'s list continues.' },
    { match: 'while minHeap and len(res) < 10', text: 'Until 10 tweets or nothing left.' },
    { match: 'count, tweetId, followeeId, index = heapq.heappop', text: 'The newest tweet not yet in the feed.' },
    { match: 'res.append(tweetId)', text: 'Add it to the feed.' },
    { match: 'if index >= 0', text: 'Does that user have an older tweet?' },
    { match: 'return res', text: 'The feed, newest first.' },
    { match: 'self.followMap[followerId].add(followeeId)', text: 'Start following.' },
    { match: 'if followeeId in self.followMap[followerId]', text: 'Is the user actually followed?' },
    { match: 'self.followMap[followerId].remove(followeeId)', text: 'Stop following.' },
  ],
} satisfies ProblemConfig;
