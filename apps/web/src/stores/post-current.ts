/** Keep the open post on a row that still exists. */
export function resolveCurrentPostId(currentId: string, posts: { id: string }[]): string {
  if (currentId && posts.some(post => post.id === currentId))
    return currentId
  return posts[0]?.id ?? ``
}
