const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const SCORES_FILE = path.join(__dirname, 'scores.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '/')));

// Helper function to read scores from the JSON file
const readScores = (callback) => {
  fs.readFile(SCORES_FILE, 'utf8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // If the file doesn't exist, return an empty array
        return callback(null, []);
      }
      return callback(err);
    }
    try {
      const scores = JSON.parse(data);
      callback(null, scores);
    } catch (parseErr) {
      callback(parseErr);
    }
  });
};

// Helper function to write scores to the JSON file
const writeScores = (scores, callback) => {
  fs.writeFile(SCORES_FILE, JSON.stringify(scores, null, 2), 'utf8', (err) => {
    if (err) {
      return callback(err);
    }
    callback(null);
  });
};

// Endpoint to get the top 10 high scores
app.get('/api/scores', (req, res) => {
  readScores((err, scores) => {
    if (err) {
      console.error('Error reading scores:', err);
      return res.status(500).json({ message: 'Error reading scores' });
    }
    // Sort scores in descending order and take the top 10
    const topScores = scores.sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(topScores);
  });
});

// Endpoint to add a new high score
app.post('/api/scores', (req, res) => {
  const { name, score } = req.body;

  if (!name || typeof score !== 'number') {
    return res.status(400).json({ message: 'Invalid name or score' });
  }

  readScores((err, scores) => {
    if (err) {
      console.error('Error reading scores:', err);
      return res.status(500).json({ message: 'Error reading scores' });
    }

    scores.push({ name, score });

    writeScores(scores, (writeErr) => {
      if (writeErr) {
        console.error('Error writing scores:', writeErr);
        return res.status(500).json({ message: 'Error writing scores' });
      }
      res.status(201).json({ message: 'Score added successfully' });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});