export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch('/api/' + path, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the API. Make sure the Express server is running.')
  }

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The API returned an unexpected response. Check that the Express server is running.')
  }

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'The request could not be completed.')
  }

  return result
}

export function postApi(path, body) {
  return apiRequest(path, { method: 'POST', body })
}
