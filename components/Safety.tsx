
import React, { useState } from 'react';
import { analyzeSafetyReport } from '../services/geminiService';

// Simple markdown-to-HTML renderer
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const htmlContent = content
        .split('\n')
        .map(line => {
            if (line.startsWith('### ')) {
                return `<h3 class="text-lg font-semibold mt-4 mb-2">${line.substring(4)}</h3>`;
            }
            if (line.startsWith('## ')) {
                return `<h2 class="text-xl font-bold mt-6 mb-3">${line.substring(3)}</h2>`;
            }
            if (line.startsWith('* ')) {
                return `<li class="ml-5 list-disc">${line.substring(2)}</li>`;
            }
            if (line.trim() === '') {
                return '<br />';
            }
            return `<p>${line}</p>`;
        })
        .join('');

    return <div dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};


const Safety: React.FC = () => {
  const [report, setReport] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!report.trim()) {
      setError('Please enter a safety incident report.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis('');

    try {
      const result = await analyzeSafetyReport(report);
      setAnalysis(result);
    } catch (err) {
      setError('Failed to analyze the report. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-2">AI-Powered Safety Analysis</h2>
      <p className="text-gray-600 mb-6">Enter a safety incident report to get an AI-generated analysis of root causes and preventive measures.</p>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Incident Report</h3>
        <textarea
          className="w-full h-48 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
          placeholder="Describe the safety incident here. e.g., 'During takeoff roll for flight UA456, the right engine experienced a bird strike, causing vibrations. The crew followed procedures, aborted takeoff, and returned to the gate safely. No injuries reported.'"
          value={report}
          onChange={(e) => setReport(e.target.value)}
          disabled={isLoading}
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="mt-4 w-full md:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
            'Analyze Report'
          )}
        </button>
      </div>

      {error && (
        <div className="mt-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {analysis && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Analysis Results</h3>
          <div className="prose max-w-none text-gray-700">
             <MarkdownRenderer content={analysis} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Safety;
