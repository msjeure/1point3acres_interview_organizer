"""
Apple Interview Data Scraper for 1point3acres
This script scrapes interview experiences from the Apple company page on 1point3acres
"""

import requests
from bs4 import BeautifulSoup
import json
import csv
from datetime import datetime
import time
import re

class AppleInterviewScraper:
    def __init__(self):
        self.base_url = "https://jobs.1point3acres.com/companies/apple"
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        self.interviews = []
    
    def fetch_page(self, url):
        """Fetch the HTML content of the page"""
        try:
            response = requests.get(url, headers=self.headers, timeout=10)
            response.raise_for_status()
            return response.text
        except requests.RequestException as e:
            print(f"Error fetching page: {e}")
            return None
    
    def parse_interview_list(self, html):
        """Parse the interview list from HTML"""
        soup = BeautifulSoup(html, 'html.parser')
        interviews = []
        
        # Find all interview entries
        # The structure may vary, so this is a general approach
        # You'll need to inspect the actual HTML structure and adjust selectors
        
        # Example: Looking for interview links and data
        interview_links = soup.find_all('a', href=re.compile(r'/bbs/thread-\d+-1-1\.html'))
        
        for link in interview_links:
            try:
                interview_data = {
                    'title': link.get_text(strip=True),
                    'url': 'https://www.1point3acres.com' + link['href'] if link['href'].startswith('/') else link['href'],
                    'timestamp': datetime.now().isoformat(),
                }
                
                # Try to extract additional metadata from parent elements
                parent = link.find_parent('div') or link.find_parent('tr')
                if parent:
                    # Look for date, views, replies, etc.
                    text_content = parent.get_text()
                    
                    # Extract position/role information
                    if 'MLE' in text_content or 'Machine Learning' in text_content:
                        interview_data['position'] = 'Machine Learning Engineer'
                    elif 'Frontend' in text_content or '前端' in text_content:
                        interview_data['position'] = 'Frontend Engineer'
                    elif 'Backend' in text_content or '后端' in text_content:
                        interview_data['position'] = 'Backend Engineer'
                    elif 'SDE' in text_content or '码农' in text_content:
                        interview_data['position'] = 'Software Engineer'
                    else:
                        interview_data['position'] = 'Unknown'
                    
                    # Extract result if mentioned
                    if '挂' in text_content or 'rejected' in text_content.lower():
                        interview_data['result'] = 'rejected'
                    elif '过' in text_content or 'pass' in text_content.lower():
                        interview_data['result'] = 'passed'
                    else:
                        interview_data['result'] = 'pending'
                
                interviews.append(interview_data)
                
            except Exception as e:
                print(f"Error parsing interview entry: {e}")
                continue
        
        return interviews
    
    def parse_detailed_interview(self, url):
        """Parse a detailed interview experience page"""
        html = self.fetch_page(url)
        if not html:
            return None
        
        soup = BeautifulSoup(html, 'html.parser')
        
        details = {
            'url': url,
            'fetched_at': datetime.now().isoformat()
        }
        
        # Extract title
        title_elem = soup.find('h1') or soup.find('span', {'id': 'thread_subject'})
        if title_elem:
            details['title'] = title_elem.get_text(strip=True)
        
        # Extract post content
        content_elem = soup.find('div', class_='t_f') or soup.find('td', class_='t_f')
        if content_elem:
            details['content'] = content_elem.get_text(strip=True)
        
        # Extract metadata (date, views, replies)
        # These selectors would need to be adjusted based on actual page structure
        
        return details
    
    def scrape_all_interviews(self):
        """Main method to scrape all interviews"""
        print("Fetching Apple interview page...")
        html = self.fetch_page(self.base_url + "#interview")
        
        if not html:
            print("Failed to fetch page")
            return []
        
        print("Parsing interview list...")
        self.interviews = self.parse_interview_list(html)
        
        print(f"Found {len(self.interviews)} interviews")
        return self.interviews
    
    def scrape_detailed_interviews(self, limit=5):
        """Scrape detailed content from individual interview pages"""
        if not self.interviews:
            self.scrape_all_interviews()
        
        detailed_interviews = []
        
        for i, interview in enumerate(self.interviews[:limit]):
            print(f"Fetching details for interview {i+1}/{limit}...")
            details = self.parse_detailed_interview(interview['url'])
            
            if details:
                # Merge with basic info
                interview.update(details)
                detailed_interviews.append(interview)
            
            # Be polite to the server
            time.sleep(1)
        
        return detailed_interviews
    
    def save_to_json(self, filename='apple_interviews.json'):
        """Save scraped data to JSON file"""
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(self.interviews, f, ensure_ascii=False, indent=2)
        print(f"Saved {len(self.interviews)} interviews to {filename}")
    
    def save_to_csv(self, filename='apple_interviews.csv'):
        """Save scraped data to CSV file"""
        if not self.interviews:
            print("No interviews to save")
            return
        
        # Get all possible keys
        keys = set()
        for interview in self.interviews:
            keys.update(interview.keys())
        
        with open(filename, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=sorted(keys))
            writer.writeheader()
            writer.writerows(self.interviews)
        
        print(f"Saved {len(self.interviews)} interviews to {filename}")
    
    def filter_interviews(self, position=None, result=None, days_ago=None):
        """Filter interviews by various criteria"""
        filtered = self.interviews
        
        if position:
            filtered = [i for i in filtered if i.get('position', '').lower() == position.lower()]
        
        if result:
            filtered = [i for i in filtered if i.get('result', '').lower() == result.lower()]
        
        # Additional filtering can be added here
        
        return filtered
    
    def get_statistics(self):
        """Get statistics about the scraped interviews"""
        if not self.interviews:
            return {}
        
        stats = {
            'total_interviews': len(self.interviews),
            'positions': {},
            'results': {}
        }
        
        for interview in self.interviews:
            position = interview.get('position', 'Unknown')
            result = interview.get('result', 'Unknown')
            
            stats['positions'][position] = stats['positions'].get(position, 0) + 1
            stats['results'][result] = stats['results'].get(result, 0) + 1
        
        return stats


def main():
    """Main execution function"""
    print("=== Apple Interview Scraper for 1point3acres ===\n")
    
    scraper = AppleInterviewScraper()
    
    # Scrape all interviews from the main page
    interviews = scraper.scrape_all_interviews()
    
    if interviews:
        # Display statistics
        stats = scraper.get_statistics()
        print("\n=== Statistics ===")
        print(f"Total interviews: {stats['total_interviews']}")
        print(f"\nBy position:")
        for position, count in stats['positions'].items():
            print(f"  {position}: {count}")
        print(f"\nBy result:")
        for result, count in stats['results'].items():
            print(f"  {result}: {count}")
        
        # Save to files
        scraper.save_to_json()
        scraper.save_to_csv()
        
        # Optionally scrape detailed content (be respectful of server load)
        print("\n=== Fetching detailed content for top 5 interviews ===")
        detailed = scraper.scrape_detailed_interviews(limit=5)
        
        if detailed:
            with open('apple_interviews_detailed.json', 'w', encoding='utf-8') as f:
                json.dump(detailed, f, ensure_ascii=False, indent=2)
            print(f"Saved detailed content for {len(detailed)} interviews")
    
    else:
        print("No interviews found. The page structure may have changed.")
        print("Please inspect the HTML and update the selectors accordingly.")


if __name__ == "__main__":
    main()


"""
USAGE INSTRUCTIONS:
===================

1. Install required packages:
   pip install requests beautifulsoup4

2. Run the scraper:
   python apple_interview_scraper.py

3. The script will:
   - Fetch the Apple company page from 1point3acres
   - Parse interview entries
   - Save data to JSON and CSV files
   - Optionally fetch detailed content from individual posts

4. For continuous monitoring, you can:
   - Set up a cron job to run this script daily/weekly
   - Store results in a database (SQLite, PostgreSQL, MongoDB)
   - Build an API to serve the data to the frontend

5. IMPORTANT NOTES:
   - Always respect robots.txt and rate limits
   - Add delays between requests (time.sleep())
   - Use appropriate User-Agent headers
   - Consider using the site's API if available
   - Be aware that scraping may violate terms of service
   - The HTML structure may change, requiring selector updates

6. To integrate with the React frontend:
   - Build a simple Flask/FastAPI backend
   - Create endpoints to serve the scraped data
   - The frontend can fetch from your API instead of sample data
   - Add real-time updates with WebSockets if needed

7. Enhanced features you can add:
   - Email notifications for new interviews matching criteria
   - Automated sentiment analysis of interview experiences
   - Trend tracking over time
   - Integration with job application tracking tools
   - Natural language processing to extract common questions
"""
