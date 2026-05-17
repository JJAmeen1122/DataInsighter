document.addEventListener('DOMContentLoaded', function() {
    // CSV Upload and Analysis
    const csvUploadForm = document.getElementById('csvUploadForm');
    const analysisResults = document.getElementById('analysisResults');
    const dataVisualization = document.getElementById('dataVisualization');
    
    csvUploadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const fileInput = document.getElementById('csvFile');
        const analysisType = document.getElementById('analysisType').value;
        
        if (fileInput.files.length === 0) {
            alert('Please select a CSV file');
            return;
        }
        
        const file = fileInput.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const csvData = e.target.result;
            analyzeCSV(csvData, analysisType);
        };
        
        reader.readAsText(file);
    });
    
    function analyzeCSV(csvData, analysisType) {
        // Show loading state
        analysisResults.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>';
        
        // Parse CSV data
        const rows = csvData.split('\n');
        const headers = rows[0].split(',');
        const data = [];
        
        for (let i = 1; i < rows.length; i++) {
            if (rows[i].trim() === '') continue;
            const values = rows[i].split(',');
            const rowData = {};
            
            for (let j = 0; j < headers.length; j++) {
                rowData[headers[j].trim()] = values[j] ? values[j].trim() : '';
            }
            
            data.push(rowData);
        }
        
        // Perform analysis based on type
        let analysisReport = '<h4>Dataset Overview</h4>';
        analysisReport += `<p><strong>Total Rows:</strong> ${data.length}</p>`;
        analysisReport += `<p><strong>Columns:</strong> ${headers.join(', ')}</p>`;
        
        // Basic statistics for numeric columns
        analysisReport += '<h5 class="mt-4">Column Statistics</h5>';
        
       headers.forEach(header => {
    const sampleValue = data[0][header];
    if (!isNaN(sampleValue)) {  // Added missing closing parenthesis
        const values = data.map(row => parseFloat(row[header])).filter(val => !isNaN(val));
        if (values.length > 0) {
            const min = Math.min(...values);
            const max = Math.max(...values);
            const sum = values.reduce((a, b) => a + b, 0);
            const avg = sum / values.length;
            
            analysisReport += `
                <div class="mb-3">
                    <h6>${header}</h6>
                    <ul>
                        <li>Min: ${min.toFixed(2)}</li>
                        <li>Max: ${max.toFixed(2)}</li>
                        <li>Average: ${avg.toFixed(2)}</li>
                        <li>Valid Values: ${values.length}/${data.length}</li>
                    </ul>
                </div>
            `;
        }
    }
});
        
        // Display analysis results
        analysisResults.innerHTML = analysisReport;
        
        // Create some sample visualizations
        createVisualizations(headers, data);
    }
    
    function createVisualizations(headers, data) {
        dataVisualization.innerHTML = '';
        
        // Find first numeric column for visualization
        let numericColumn = null;
        for (let i = 0; i < headers.length; i++) {
            const sampleValue = data[0][headers[i]];
            if (!isNaN(sampleValue)) {
                numericColumn = headers[i];
                break;
            }
        }
        
        if (numericColumn) {
            const values = data.map(row => parseFloat(row[numericColumn])).filter(val => !isNaN(val));
            
            // Create histogram
            const histogramCanvas = document.createElement('canvas');
            histogramCanvas.width = 400;
            histogramCanvas.height = 300;
            dataVisualization.appendChild(histogramCanvas);
            
            const ctx = histogramCanvas.getContext('2d');
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['0-25%', '25-50%', '50-75%', '75-100%'],
                    datasets: [{
                        label: `Distribution of ${numericColumn}`,
                        data: [
                            values.filter(v => v <= 25).length,
                            values.filter(v => v > 25 && v <= 50).length,
                            values.filter(v => v > 50 && v <= 75).length,
                            values.filter(v => v > 75).length
                        ],
                        backgroundColor: 'rgba(54, 162, 235, 0.5)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    }
    
    // YouTube Rankings
    const youtubeSearch = document.getElementById('youtubeSearch');
    const searchBtn = document.getElementById('searchBtn');
    const rankingCriteria = document.getElementById('rankingCriteria');
    const youtubeResults = document.getElementById('youtubeResults');
    const defaultYtMessage = document.getElementById('defaultYtMessage');
    const loadingSpinner = document.getElementById('loadingSpinner');
    
    searchBtn.addEventListener('click', fetchYouTubeVideos);
    rankingCriteria.addEventListener('change', fetchYouTubeVideos);
    
    // Sample data - in a real app, you would call the YouTube API
    const sampleVideos = [
        {
            title: "How to Analyze Big Data with Python",
            channel: "Data Science Tutorials",
            views: "1.2M",
            likes: "45K",
            comments: "3.2K",
            thumbnail: "https://i.ytimg.com/vi/example1/hqdefault.jpg",
            link: "https://youtube.com/watch?v=example1",
            published: "2 weeks ago"
        },
        {
            title: "Advanced Data Visualization Techniques",
            channel: "Tech Analytics",
            views: "856K",
            likes: "32K",
            comments: "2.1K",
            thumbnail: "https://i.ytimg.com/vi/example2/hqdefault.jpg",
            link: "https://youtube.com/watch?v=example2",
            published: "1 month ago"
        },
        {
            title: "Machine Learning for Beginners",
            channel: "AI Explained",
            views: "2.5M",
            likes: "78K",
            comments: "5.4K",
            thumbnail: "https://i.ytimg.com/vi/example3/hqdefault.jpg",
            link: "https://youtube.com/watch?v=example3",
            published: "3 months ago"
        },
        {
            title: "The Future of Data Analysis",
            channel: "Future Tech",
            views: "1.8M",
            likes: "62K",
            comments: "4.1K",
            thumbnail: "https://i.ytimg.com/vi/example4/hqdefault.jpg",
            link: "https://youtube.com/watch?v=example4",
            published: "5 days ago"
        },
        {
            title: "Big Data in 2023: Trends and Predictions",
            channel: "Tech Trends",
            views: "1.1M",
            likes: "38K",
            comments: "2.8K",
            thumbnail: "https://i.ytimg.com/vi/example5/hqdefault.jpg",
            link: "https://youtube.com/watch?v=example5",
            published: "3 weeks ago"
        }
    ];
    
    function fetchYouTubeVideos() {
        const searchTerm = youtubeSearch.value.trim();
        const criteria = rankingCriteria.value;
        
        if (!searchTerm) {
            defaultYtMessage.style.display = 'block';
            youtubeResults.innerHTML = '<div class="col-12 text-center py-5"><p class="text-muted">Enter a search term or select a category to view top YouTube videos</p></div>';
            return;
        }
        
        defaultYtMessage.style.display = 'none';
        loadingSpinner.style.display = 'block';
        youtubeResults.innerHTML = '';
        
        // Simulate API call delay
        setTimeout(() => {
            loadingSpinner.style.display = 'none';
            
            // Sort sample videos based on criteria
            let sortedVideos = [...sampleVideos];
            if (criteria === 'views') {
                sortedVideos.sort((a, b) => parseFloat(b.views) - parseFloat(a.views));
            } else if (criteria === 'likes') {
                sortedVideos.sort((a, b) => parseFloat(b.likes) - parseFloat(a.likes));
            } else if (criteria === 'comments') {
                sortedVideos.sort((a, b) => parseFloat(b.comments) - parseFloat(a.comments));
            } else if (criteria === 'engagement') {
                // Simple engagement calculation (likes + comments per view)
                sortedVideos.sort((a, b) => {
                    const aEngagement = (parseFloat(a.likes) + parseFloat(a.comments)) / parseFloat(a.views);
                    const bEngagement = (parseFloat(b.likes) + parseFloat(b.comments)) / parseFloat(b.views);
                    return bEngagement - aEngagement;
                });
            }
            
            // Display videos
            sortedVideos.forEach(video => {
                const videoCol = document.createElement('div');
                videoCol.className = 'col-md-6 col-lg-4 mb-4';
                videoCol.innerHTML = `
                    <div class="card h-100 shadow-sm">
                        <img src="${video.thumbnail}" class="card-img-top" alt="${video.title}">
                        <div class="card-body">
                            <h5 class="card-title">${video.title}</h5>
                            <p class="card-text text-muted">${video.channel}</p>
                            <div class="d-flex justify-content-between">
                                <small class="text-muted"><i class="bi bi-eye-fill"></i> ${video.views}</small>
                                <small class="text-muted"><i class="bi bi-hand-thumbs-up-fill"></i> ${video.likes}</small>
                                <small class="text-muted"><i class="bi bi-chat-fill"></i> ${video.comments}</small>
                            </div>
                        </div>
                        <div class="card-footer bg-white">
                            <a href="${video.link}" target="_blank" class="btn btn-sm btn-outline-primary">Watch Video</a>
                            <small class="text-muted float-end">${video.published}</small>
                        </div>
                    </div>
                `;
                youtubeResults.appendChild(videoCol);
            });
        }, 1500);
    }
});