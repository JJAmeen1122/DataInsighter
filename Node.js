// server.js
const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.static('public'));
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Routes
app.post('/api/analyze-csv', upload.single('csvFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const results = [];
    const filePath = path.join(__dirname, req.file.path);

    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            // Clean up the uploaded file
            fs.unlinkSync(filePath);
            
            // Basic analysis
            const analysis = {
                rowCount: results.length,
                columns: Object.keys(results[0] || {}),
                sampleData: results.slice(0, 5)
            };
            
            // Add numeric column stats if available
            analysis.columnStats = {};
            analysis.columns.forEach(col => {
                const sampleValue = results[0][col];
                if (!isNaN(sampleValue)) {
                    const values = results.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
                    if (values.length > 0) {
                        analysis.columnStats[col] = {
                            min: Math.min(...values),
                            max: Math.max(...values),
                            avg: values.reduce((a, b) => a + b, 0) / values.length,
                            count: values.length
                        };
                    }
                }
            });
            
            res.json(analysis);
        });
});

// YouTube API proxy (you would need to set up YouTube API credentials)
app.get('/api/youtube-videos', async (req, res) => {
    try {
        const { q, order } = req.query;
        
        // In a real app, you would call the actual YouTube API
        // This is just a mock response
        const mockResponse = {
            items: [
                {
                    id: { videoId: "abc123" },
                    snippet: {
                        title: "Sample Video 1",
                        channelTitle: "Sample Channel",
                        publishedAt: "2023-01-01T00:00:00Z",
                        thumbnails: {
                            medium: { url: "https://i.ytimg.com/vi/abc123/mqdefault.jpg" }
                        }
                    },
                    statistics: {
                        viewCount: "1000000",
                        likeCount: "50000",
                        commentCount: "3000"
                    }
                }
                // More videos...
            ]
        };
        
        res.json(mockResponse);
    } catch (error) {
        console.error('YouTube API error:', error);
        res.status(500).json({ error: 'Failed to fetch YouTube videos' });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});