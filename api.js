const API_URL = '/api';

// Fetches the top 10 high scores from the server
async function getScores() {
  try {
    const response = await fetch(`${API_URL}/scores`);
    if (!response.ok) {
      throw new Error(`Error fetching scores: ${response.statusText}`);
    }
    const scores = await response.json();
    return scores;
  } catch (error) {
    console.error('Failed to get scores:', error);
    return []; // Return an empty array on error
  }
}

// Submits a new score to the server
async function submitScore(name, score) {
  try {
    const response = await fetch(`${API_URL}/scores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, score }),
    });

    if (!response.ok) {
      throw new Error(`Error submitting score: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('Score submitted successfully:', result);
    return result;
  } catch (error) {
    console.error('Failed to submit score:', error);
    return null;
  }
}