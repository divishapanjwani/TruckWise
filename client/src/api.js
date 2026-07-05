export default {
  post: async (url, data) => {
    const baseURL = 'http://127.0.0.1:8000';
    const response = await fetch(`${baseURL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return { data: await response.json() };
  },
  get: async (url) => {
    const baseURL = 'http://127.0.0.1:8000';
    const response = await fetch(`${baseURL}${url}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      }
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return { data: await response.json() };
  }
};
