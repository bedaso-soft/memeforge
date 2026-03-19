import React, { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

const MemeStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/stats');
        const data = await res.json();
        
        if (data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        setError('Failed to load stats');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!stats) return null;

  return (
    <div className="bg-gray-800 rounded-lg p-4 mt-4 w-full">
      <h3 className="text-lg font-semibold mb-3">📊 Meme Statistics</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-sm text-gray-400">Total Memes</p>
          <p className="text-2xl font-bold">{stats.totalMemes}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-sm text-gray-400">Total Likes</p>
          <p className="text-2xl font-bold">{stats.totalLikes}</p>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-sm text-gray-400 mb-2">Style Distribution</p>
        {stats.styleDistribution.map((style) => (
          <div key={style._id} className="flex items-center gap-2 mb-1">
            <span className="text-sm capitalize w-20">{style._id}:</span>
            <div className="flex-1 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-indigo-500 rounded-full h-2"
                style={{ 
                  width: `${(style.count / stats.totalMemes) * 100}%` 
                }}
              />
            </div>
            <span className="text-sm">{style.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemeStats;