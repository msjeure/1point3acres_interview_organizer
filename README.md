# Apple Interview Organizer Agent

A comprehensive system to scrape, organize, and track Apple interview experiences from 1point3acres (一亩三分地).

## 🎯 Overview

This agent consists of three main components:

1. **Frontend Interface** (React) - Interactive dashboard to view and filter interviews
2. **Web Scraper** (Python) - Automated data collection from 1point3acres
3. **Backend API** (Optional) - Server to coordinate scraping and serve data

## 📁 Project Structure

```
apple-interview-organizer/
├── frontend/
│   └── apple-interview-organizer.jsx    # React dashboard
├── scraper/
│   └── apple_interview_scraper.py       # Python scraper
├── backend/                              # Optional API server
│   ├── app.py                           # Flask/FastAPI server
│   └── database.py                      # Database models
├── data/
│   ├── apple_interviews.json            # Scraped data
│   └── apple_interviews.csv             # Export format
└── README.md
```

## 🚀 Quick Start

### Option 1: Simple Setup (Static Data)

1. **Run the scraper to collect data:**
```bash
pip install requests beautifulsoup4
python apple_interview_scraper.py
```

2. **Use the React frontend with sample data:**
- Open `apple-interview-organizer.jsx` in a React environment
- The component works standalone with sample data

### Option 2: Full Setup (Dynamic Data)

See the "Full Implementation" section below.

## 🔧 Component Details

### 1. Frontend (React)

**Features:**
- ✅ Interview list with filtering and sorting
- ✅ Search by title, position, or keywords
- ✅ Filter by position type and result status
- ✅ Sort by date, views, or replies
- ✅ Export to CSV
- ✅ Real-time statistics dashboard
- ✅ Responsive design with Tailwind CSS

**To customize:**
```javascript
// Update the API endpoint
const fetchLatestInterviews = async () => {
  const response = await fetch('http://your-api.com/interviews');
  const data = await response.json();
  setInterviews(data);
};
```

### 2. Web Scraper (Python)

**Features:**
- ✅ Scrapes interview list from main page
- ✅ Fetches detailed content from individual posts
- ✅ Extracts position, result, date, views, replies
- ✅ Saves to JSON and CSV
- ✅ Rate limiting and polite scraping
- ✅ Error handling and retry logic

**To run:**
```bash
python apple_interview_scraper.py
```

**To schedule automated scraping:**
```bash
# Linux/Mac - Add to crontab
# Run daily at 9 AM
0 9 * * * /usr/bin/python3 /path/to/apple_interview_scraper.py

# Windows - Use Task Scheduler
# Or use Python's schedule library
```

## 🏗️ Full Implementation

### Step 1: Set Up Backend API

Create a Flask API to serve scraped data:

```python
# backend/app.py
from flask import Flask, jsonify
from flask_cors import CORS
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

@app.route('/api/interviews', methods=['GET'])
def get_interviews():
    with open('../data/apple_interviews.json', 'r') as f:
        interviews = json.load(f)
    return jsonify(interviews)

@app.route('/api/interviews/stats', methods=['GET'])
def get_stats():
    with open('../data/apple_interviews.json', 'r') as f:
        interviews = json.load(f)
    
    stats = {
        'total': len(interviews),
        'positions': {},
        'results': {}
    }
    
    for interview in interviews:
        pos = interview.get('position', 'Unknown')
        res = interview.get('result', 'Unknown')
        stats['positions'][pos] = stats['positions'].get(pos, 0) + 1
        stats['results'][res] = stats['results'].get(res, 0) + 1
    
    return jsonify(stats)

@app.route('/api/scrape', methods=['POST'])
def trigger_scrape():
    # Trigger the scraper
    import subprocess
    subprocess.run(['python', '../scraper/apple_interview_scraper.py'])
    return jsonify({'status': 'scraping started'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

Install dependencies:
```bash
pip install flask flask-cors
```

Run the server:
```bash
python backend/app.py
```

### Step 2: Add Database (Optional)

For persistent storage and better querying:

```python
# backend/database.py
from sqlalchemy import create_engine, Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

Base = declarative_base()

class Interview(Base):
    __tablename__ = 'interviews'
    
    id = Column(Integer, primary_key=True)
    title = Column(String)
    url = Column(String, unique=True)
    position = Column(String)
    result = Column(String)
    date = Column(String)
    views = Column(Integer)
    replies = Column(Integer)
    content = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'url': self.url,
            'position': self.position,
            'result': self.result,
            'date': self.date,
            'views': self.views,
            'replies': self.replies,
            'content': self.content,
            'created_at': self.created_at.isoformat()
        }

# Create database
engine = create_engine('sqlite:///interviews.db')
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)
```

### Step 3: Automated Scraping Pipeline

Create a scheduler to run scraping automatically:

```python
# scraper/scheduler.py
import schedule
import time
from apple_interview_scraper import AppleInterviewScraper

def job():
    print(f"Starting scrape at {time.strftime('%Y-%m-%d %H:%M:%S')}")
    scraper = AppleInterviewScraper()
    interviews = scraper.scrape_all_interviews()
    
    if interviews:
        scraper.save_to_json()
        scraper.save_to_csv()
        
        # Optional: Save to database
        # from database import Session, Interview
        # session = Session()
        # for data in interviews:
        #     interview = Interview(**data)
        #     session.add(interview)
        # session.commit()
    
    print(f"Scrape completed. Found {len(interviews)} interviews")

# Schedule the job
schedule.every().day.at("09:00").do(job)  # Run daily at 9 AM
# schedule.every(6).hours.do(job)  # Or every 6 hours
# schedule.every().monday.at("10:00").do(job)  # Or weekly

print("Scheduler started. Press Ctrl+C to exit.")
while True:
    schedule.run_pending()
    time.sleep(60)
```

Run the scheduler:
```bash
pip install schedule
python scraper/scheduler.py
```

### Step 4: Connect Frontend to Backend

Update the React component to fetch from your API:

```javascript
const fetchLatestInterviews = async () => {
  setLoading(true);
  try {
    const response = await fetch('http://localhost:5000/api/interviews');
    const data = await response.json();
    setInterviews(data);
  } catch (error) {
    console.error('Error fetching interviews:', error);
  }
  setLoading(false);
};

// Call on component mount
useEffect(() => {
  fetchLatestInterviews();
}, []);
```

## 🎨 Advanced Features

### 1. Real-time Notifications

Add email or Slack notifications for new interviews:

```python
def send_notification(interview):
    import smtplib
    from email.mime.text import MIMEText
    
    msg = MIMEText(f"New interview posted: {interview['title']}")
    msg['Subject'] = 'New Apple Interview Experience'
    msg['From'] = 'your-email@example.com'
    msg['To'] = 'recipient@example.com'
    
    with smtplib.SMTP('smtp.gmail.com', 587) as server:
        server.starttls()
        server.login('your-email@example.com', 'your-password')
        server.send_message(msg)
```

### 2. Natural Language Processing

Extract common interview questions:

```python
from collections import Counter
import re

def extract_questions(interviews):
    questions = []
    
    for interview in interviews:
        content = interview.get('content', '')
        # Simple pattern to find questions
        matches = re.findall(r'([^.!?]*\?)', content)
        questions.extend(matches)
    
    # Get most common questions
    common = Counter(questions).most_common(20)
    return common
```

### 3. Sentiment Analysis

Analyze interview difficulty and experience:

```python
from textblob import TextBlob

def analyze_sentiment(content):
    blob = TextBlob(content)
    polarity = blob.sentiment.polarity  # -1 to 1
    
    if polarity > 0.3:
        return 'positive'
    elif polarity < -0.3:
        return 'negative'
    else:
        return 'neutral'
```

### 4. Dashboard Analytics

Add charts and visualizations:

```javascript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

// Track interviews over time
const InterviewTrends = ({ interviews }) => {
  const data = processInterviewsByMonth(interviews);
  
  return (
    <LineChart width={600} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="count" stroke="#3b82f6" />
    </LineChart>
  );
};
```

## ⚠️ Important Considerations

### Legal & Ethical
- ✅ Always check the website's `robots.txt` and Terms of Service
- ✅ Respect rate limits and add delays between requests
- ✅ Don't overload servers with too many concurrent requests
- ✅ Consider using official APIs if available
- ✅ Don't scrape private or sensitive information

### Technical
- ✅ Handle pagination if there are multiple pages
- ✅ Implement retry logic for failed requests
- ✅ Cache results to reduce server load
- ✅ Monitor for HTML structure changes
- ✅ Use proxies if making many requests
- ✅ Log all scraping activities

### Data Privacy
- ✅ Don't store personal information without consent
- ✅ Anonymize data where appropriate
- ✅ Implement data retention policies
- ✅ Secure your database and API

## 🔄 Maintenance

The scraper may need updates when:
- The website changes its HTML structure
- New fields are added to interview posts
- The URL structure changes
- Anti-scraping measures are implemented

To update selectors:
1. Inspect the page HTML
2. Identify new CSS selectors or XPath
3. Update the `parse_interview_list()` method
4. Test thoroughly before deploying

## 📊 Alternative Approaches

### 1. Browser Automation (For JavaScript-heavy sites)
```python
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
driver.get('https://jobs.1point3acres.com/companies/apple#interview')
# Wait for JavaScript to load
time.sleep(3)
# Now scrape the rendered content
```

### 2. API Approach (Best if available)
Check if 1point3acres has a public API for accessing interview data.

### 3. RSS/Atom Feeds
Some sites provide feeds for new content.

## 🎓 Learning Resources

- **Web Scraping**: Real Python's web scraping tutorial
- **React**: Official React documentation
- **Flask**: Flask mega-tutorial
- **BeautifulSoup**: Official documentation

## 📝 License

This is a sample project for educational purposes. Ensure you comply with 1point3acres' terms of service before deploying.

## 🤝 Contributing

Feel free to extend this agent with:
- Better natural language processing
- Machine learning for categorization
- Integration with job tracking apps
- Mobile app version
- Chrome extension for quick access

---

**Built with ❤️ to help job seekers prepare for interviews**
