import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, RefreshCw, Calendar, Briefcase, TrendingUp } from 'lucide-react';

export default function AppleInterviewOrganizer() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPosition, setFilterPosition] = useState('all');
  const [filterResult, setFilterResult] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Sample data structure - in production, this would fetch from the actual page
  const sampleInterviews = [
    {
      id: 1,
      title: '果子MLE店面',
      position: 'Machine Learning Engineer',
      company: 'Apple',
      year: '2026(1-3月)',
      type: '全职',
      category: 'MachineLearningEng',
      status: '应届毕业生',
      date: '1 天前',
      views: 2,
      replies: 5,
      url: 'https://www.1point3acres.com/bbs/thread-1165265-1-1.html'
    },
    {
      id: 2,
      title: '26年新鲜苹果前端电面',
      position: 'Frontend Engineer',
      company: 'Apple',
      year: '2026(1-3月)',
      type: '全职',
      category: 'FrontEndEng',
      status: '在职跳槽',
      date: '10 天前',
      views: 2,
      replies: 6,
      url: 'https://www.1point3acres.com/bbs/thread-1164198-1-1.html'
    },
    {
      id: 3,
      title: 'Apple 前端｜电面[挂]',
      position: 'Frontend Engineer',
      company: 'Apple',
      year: '2026(1-3月)',
      type: '全职',
      category: 'FrontEndEng',
      status: '在职跳槽',
      result: 'rejected',
      date: '13 天前',
      views: 0,
      replies: 2,
      url: 'https://www.1point3acres.com/bbs/thread-1163729-1-1.html'
    },
    {
      id: 4,
      title: 'Apple SDS MLE Hiring Manager 面',
      position: 'Machine Learning Engineer',
      company: 'Apple',
      year: '2026(1-3月)',
      type: '全职',
      category: 'MachineLearningEng',
      status: '在职跳槽',
      date: '14 天前',
      views: 9,
      replies: 10,
      url: 'https://www.1point3acres.com/bbs/thread-1163625-1-1.html'
    },
    {
      id: 5,
      title: 'Apple 两轮纯 Coding 面经',
      position: 'Software Engineer',
      company: 'Apple',
      year: '2026(1-3月)',
      type: '全职',
      category: '码农类General',
      status: '应届毕业生',
      date: '18 天前',
      views: 3,
      replies: 12,
      url: 'https://www.1point3acres.com/bbs/thread-1163129-1-1.html'
    }
  ];

  useEffect(() => {
    // Simulate initial load
    setInterviews(sampleInterviews);
  }, []);

  const fetchLatestInterviews = async () => {
    setLoading(true);
    // In production, this would use a proxy or backend service to scrape the page
    // For now, we'll simulate a delay
    setTimeout(() => {
      setInterviews(sampleInterviews);
      setLoading(false);
    }, 1000);
  };

  const filteredInterviews = interviews.filter(interview => {
    const matchesSearch = interview.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         interview.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPosition = filterPosition === 'all' || interview.category === filterPosition;
    const matchesResult = filterResult === 'all' || 
                         (filterResult === 'rejected' && interview.result === 'rejected') ||
                         (filterResult === 'pending' && !interview.result);
    return matchesSearch && matchesPosition && matchesResult;
  });

  const sortedInterviews = [...filteredInterviews].sort((a, b) => {
    if (sortBy === 'date') {
      return a.id - b.id; // Newer first (lower IDs are newer in our sample)
    } else if (sortBy === 'views') {
      return b.views - a.views;
    } else if (sortBy === 'replies') {
      return b.replies - a.replies;
    }
    return 0;
  });

  const positions = [...new Set(interviews.map(i => i.category))];

  const exportToCSV = () => {
    const headers = ['Title', 'Position', 'Year', 'Type', 'Status', 'Date', 'Views', 'Replies', 'URL'];
    const rows = filteredInterviews.map(i => [
      i.title,
      i.position,
      i.year,
      i.type,
      i.status,
      i.date,
      i.views,
      i.replies,
      i.url
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'apple-interviews.csv';
    a.click();
  };

  const stats = {
    total: interviews.length,
    thisMonth: interviews.filter(i => i.date.includes('天前') && parseInt(i.date) <= 30).length,
    avgViews: Math.round(interviews.reduce((sum, i) => sum + i.views, 0) / interviews.length),
    avgReplies: Math.round(interviews.reduce((sum, i) => sum + i.replies, 0) / interviews.length)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 mb-2">
                Apple Interview Organizer
              </h1>
              <p className="text-slate-600">
                Track and organize interview experiences from 1point3acres
              </p>
            </div>
            <button
              onClick={fetchLatestInterviews}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <Briefcase className="w-4 h-4" />
                <span className="text-sm font-medium">Total Interviews</span>
              </div>
              <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">This Month</span>
              </div>
              <p className="text-2xl font-bold text-green-900">{stats.thisMonth}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-purple-600 mb-1">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">Avg Views</span>
              </div>
              <p className="text-2xl font-bold text-purple-900">{stats.avgViews}</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-orange-600 mb-1">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">Avg Replies</span>
              </div>
              <p className="text-2xl font-bold text-orange-900">{stats.avgReplies}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search interviews..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={filterPosition}
              onChange={(e) => setFilterPosition(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Positions</option>
              {positions.map(pos => (
                <option key={pos} value={pos}>{pos}</option>
              ))}
            </select>

            <select
              value={filterResult}
              onChange={(e) => setFilterResult(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Results</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>

            <button
              onClick={exportToCSV}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm text-slate-600">Sort by:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setSortBy('date')}
                className={`px-3 py-1 rounded-lg text-sm ${
                  sortBy === 'date'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                Date
              </button>
              <button
                onClick={() => setSortBy('views')}
                className={`px-3 py-1 rounded-lg text-sm ${
                  sortBy === 'views'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                Views
              </button>
              <button
                onClick={() => setSortBy('replies')}
                className={`px-3 py-1 rounded-lg text-sm ${
                  sortBy === 'replies'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                Replies
              </button>
            </div>
          </div>
        </div>

        {/* Interview List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Title</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Position</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Status</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Date</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Engagement</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sortedInterviews.map((interview) => (
                  <tr key={interview.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <div>
                          <p className="font-medium text-slate-800">{interview.title}</p>
                          <p className="text-sm text-slate-500">{interview.year}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {interview.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-slate-700">{interview.status}</span>
                        {interview.result === 'rejected' && (
                          <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 w-fit">
                            Rejected
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {interview.date}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-4 text-sm text-slate-600">
                        <span>{interview.views} views</span>
                        <span>{interview.replies} replies</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={interview.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        View Details →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sortedInterviews.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No interviews found matching your filters
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">How to use this organizer:</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Click "Refresh Data" to fetch the latest interview experiences from 1point3acres</li>
            <li>• Use filters to narrow down by position type, result, or search keywords</li>
            <li>• Sort by date, views, or replies to find the most relevant experiences</li>
            <li>• Export to CSV to save the data for offline analysis or tracking</li>
            <li>• Click "View Details" to read the full interview experience on the original site</li>
          </ul>
          
          <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
            <p className="text-sm text-slate-700 font-medium mb-2">💡 To build a full scraping agent:</p>
            <p className="text-sm text-slate-600">
              You'll need a backend service (Python + BeautifulSoup/Scrapy or Node.js + Puppeteer) 
              to periodically scrape the page, parse the HTML, and store data in a database. 
              This frontend can then fetch from your API instead of using sample data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
