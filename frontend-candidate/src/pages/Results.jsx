import React from 'react';
import { useResults } from '../hooks/useResults';
import { Award, Download, Star, TrendingUp, FileText, CheckCircle2, Circle } from 'lucide-react';

// Simple progress bar component
const ProgressBar = ({ percent, color }) => (
  <div className="progress-bar" style={{ backgroundColor: '#e5e7eb', borderRadius: '8px', height: '12px', width: '100%' }}>
    <div
      style={{
        width: `${percent}%`,
        backgroundColor: color,
        height: '100%',
        borderRadius: '8px',
        transition: 'width 0.5s ease-in-out',
      }}
    ></div>
  </div>
);

const Results = () => {
  const { results, loading, error } = useResults();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        <p className="mt-4 text-gray-600">Loading candidate results...</p>
      </div>
    );
  }

  if (error || !results) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <p className="text-red-600">{error || 'Unable to load candidate results.'}</p>
      </div>
    );
  }

  // Example static data for status and labels – replace with real data as needed
  const status = 'Selected';
  const statusLabel = 'Offer Extended';
  const batchLabel = 'Q1-2024 Batch';

  // Performance metrics – assuming results contain percentage scores
  const metrics = [
    { label: 'Technical Proficiency', percent: results.technicalScore ?? 85, eval: 'Strong technical foundation with solid architectural decisions.' },
    { label: 'Communication', percent: results.communicationScore ?? 90, eval: 'Clear, concise, and effective communication throughout the interview.' },
    { label: 'Clarity', percent: results.clarityScore ?? 88, eval: 'Answers were well‑structured and easy to follow.' },
  ];

  const strengths = results.strengths ?? ['Architectural Thinking', 'Problem Solving', 'Frontend Scalability', 'Communication Skills'];
  const growthAreas = results.improvements ?? ['Cloud‑native architecture exposure', 'Production‑scale optimization'];

  const recommendation = results.hiringSignal ?? 'Hire';
  const summary = results.overallSummary ?? `${results.candidateName} demonstrated excellent technical and interpersonal abilities, making them a strong fit for the role.`;
  return (
    <div className="rs-page bg-gray-50 min-h-screen p-6 font-inter">
    {/* Premium Header */}
    <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row items-center justify-between mb-8">
      <div className="flex items-center space-x-4 mb-4 md:mb-0">
        <Award size={28} className="text-white" />
        <h1 className="text-3xl font-extrabold tracking-tight">Candidate Result</h1>
      </div>
      <div className="flex space-x-3">
        <span className="px-4 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium">{status}</span>
        <span className="px-4 py-1 bg-blue-200 text-blue-800 rounded-full text-sm font-medium">{statusLabel}</span>
        <span className="px-4 py-1 bg-gray-200 text-gray-800 rounded-full text-sm font-medium">{batchLabel}</span>
      </div>
    </header>

      {/* Performance Snapshot */}
      <section className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Performance Snapshot</h2>
        <div className="space-y-4">
          {metrics.map((m) => (
            <div key={m.label}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{m.label}</span>
                <span className="text-sm font-medium text-gray-600">{m.percent}%</span>
              </div>
              <ProgressBar percent={m.percent} color="#2563EB" />
              <p className="mt-1 text-sm text-gray-500 italic">{m.eval}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Strengths & Growth Areas */}
      <section className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Key Strengths</h3>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-center">
                <CheckCircle2 size={16} className="text-green-600 mr-2" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Growth Areas</h3>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            {growthAreas.map((g, i) => (
              <li key={i} className="flex items-center">
                <Circle size={16} className="text-red-600 mr-2" />
                {g}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final Recommendation */}
      <section className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Final Recommendation</h3>
        <p className="mb-2"><strong>Hiring Recommendation:</strong> {recommendation}</p>
        <p className="mb-2"><strong>Overall Evaluation:</strong> {summary}</p>
      </section>

      {/* Download PDF Button */}
      <div className="flex justify-end">
        <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
          <Download size={18} className="mr-2" />
          Download PDF
        </button>
      </div>
    </div>
  );
};

export default Results;
