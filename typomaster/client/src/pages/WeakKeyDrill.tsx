import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Zap, RefreshCw, Sparkles, AlertCircle, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/useUserStore';
import { KeyboardHeatmap } from '@/components/game';
import { apiClient } from '@/api/apiClient';
import type { HeatmapData, AIGeneratedText } from '@/types';
import toast from 'react-hot-toast';

// Fallback practice texts for weak keys
const WEAK_KEY_PRACTICE_TEXTS: Record<string, string[]> = {
  q: ['Quick queries require quite a lot of quality.', 'The queen quietly questioned the quirky quail.'],
  z: ['Zebras zigzag zealously across the zone.', 'The wizard realized the puzzle with zeal.'],
  x: ['Extra exercise exhilarates excellent experts.', 'The exact example exceeded expectations exactly.'],
  p: ['People prepare perfectly polished presentations.', 'The purple paper prompted proper planning.'],
  v: ['Vivid visions validate various viewpoints.', 'The valley village viewed vast velvety vines.'],
  default: ['The quick brown fox jumps over the lazy dog.', 'Pack my box with five dozen liquor jugs.'],
};

export default function WeakKeyDrill() {
  const navigate = useNavigate();
  const { weakKeys, setWeakKeys, recentSessions } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState<AIGeneratedText | null>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapData>({
    keys: {},
    weakKeys: weakKeys,
    strongKeys: [],
  });
  const [error, setError] = useState<string | null>(null);

  // Calculate weak keys from local sessions if no API data
  const calculateLocalWeakKeys = useCallback(() => {
    if (recentSessions.length === 0) return [];
    
    // This would need keystroke data from sessions
    // For now, use mock data
    return ['q', 'z', 'x'];
  }, [recentSessions]);

  // Fetch weak keys and heatmap data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const [weakKeysRes, heatmapRes] = await Promise.all([
        apiClient.getWeakKeys(),
        apiClient.getHeatmapData(),
      ]);

      if (weakKeysRes.success && weakKeysRes.data) {
        setWeakKeys(weakKeysRes.data);
      } else {
        // Fallback to local calculation
        const localKeys = calculateLocalWeakKeys();
        setWeakKeys(localKeys.length > 0 ? localKeys : ['q', 'z', 'x']);
      }

      if (heatmapRes.success && heatmapRes.data) {
        setHeatmapData(heatmapRes.data);
      } else {
        // Use mock data for demo
        setHeatmapData({
          keys: {
            a: { key: 'a', totalAttempts: 100, errors: 2, errorRate: 0.02, averageFlightTime: 120 },
            s: { key: 's', totalAttempts: 95, errors: 3, errorRate: 0.03, averageFlightTime: 115 },
            q: { key: 'q', totalAttempts: 50, errors: 15, errorRate: 0.3, averageFlightTime: 180 },
            z: { key: 'z', totalAttempts: 30, errors: 8, errorRate: 0.27, averageFlightTime: 200 },
            x: { key: 'x', totalAttempts: 25, errors: 5, errorRate: 0.2, averageFlightTime: 190 },
          },
          weakKeys: weakKeys.length > 0 ? weakKeys : ['q', 'z', 'x'],
          strongKeys: ['a', 's', 'd', 'f'],
        });
      }
    } catch (err) {
      // Use mock data for demo
      const mockWeakKeys = ['q', 'z', 'x'];
      setWeakKeys(mockWeakKeys);
      setHeatmapData({
        keys: {
          a: { key: 'a', totalAttempts: 100, errors: 2, errorRate: 0.02, averageFlightTime: 120 },
          s: { key: 's', totalAttempts: 95, errors: 3, errorRate: 0.03, averageFlightTime: 115 },
          q: { key: 'q', totalAttempts: 50, errors: 15, errorRate: 0.3, averageFlightTime: 180 },
          z: { key: 'z', totalAttempts: 30, errors: 8, errorRate: 0.27, averageFlightTime: 200 },
          x: { key: 'x', totalAttempts: 25, errors: 5, errorRate: 0.2, averageFlightTime: 190 },
        },
        weakKeys: mockWeakKeys,
        strongKeys: ['a', 's', 'd', 'f'],
      });
    } finally {
      setIsLoading(false);
    }
  }, [setWeakKeys, calculateLocalWeakKeys, weakKeys]);

  useEffect(() => {
    fetchData();
  }, []);

  // Generate AI practice text
  const generatePracticeText = async () => {
    if (weakKeys.length === 0) {
      toast.error('No weak keys detected. Complete more practice sessions first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiClient.generatePracticeText(weakKeys, 'medium');
      if (response.success && response.data) {
        setGeneratedText(response.data);
        toast.success('Practice text generated!');
      } else {
        throw new Error('Failed to generate text');
      }
    } catch (err) {
      // Fallback to local text generation
      const targetKey = weakKeys[0] || 'default';
      const texts = WEAK_KEY_PRACTICE_TEXTS[targetKey] || WEAK_KEY_PRACTICE_TEXTS.default;
      const selectedText = texts[Math.floor(Math.random() * texts.length)];
      
      // Add more sentences targeting weak keys
      let fullText = selectedText;
      weakKeys.forEach(key => {
        const keyTexts = WEAK_KEY_PRACTICE_TEXTS[key] || [];
        if (keyTexts.length > 0) {
          fullText += ' ' + keyTexts[Math.floor(Math.random() * keyTexts.length)];
        }
      });

      setGeneratedText({
        text: fullText,
        targetKeys: weakKeys,
        difficulty: 'medium',
        generatedAt: new Date().toISOString(),
      });
      toast.success('Practice text generated (offline mode)');
    } finally {
      setIsLoading(false);
    }
  };

  // Start practice with generated text
  const startPractice = () => {
    if (generatedText) {
      navigate('/practice/custom', { state: { customText: generatedText.text } });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Zap className="w-8 h-8 text-yellow-400" />
            Weak Key Drill
          </h1>
          <p className="text-dark-400 mt-2">
            Practice your problem keys with AI-generated exercises
          </p>
        </div>

        <button
          onClick={generatePracticeText}
          disabled={isLoading || weakKeys.length === 0}
          className="btn-primary flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          Generate Practice
        </button>
      </div>

      {/* Weak Keys Summary */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Your Weak Keys</h2>
        {weakKeys.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {weakKeys.map((key) => (
              <motion.span
                key={key}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-4 py-2 bg-red-900/30 border border-red-700 rounded-lg text-red-300 font-mono text-lg"
              >
                {key.toUpperCase()}
              </motion.span>
            ))}
          </div>
        ) : (
          <p className="text-dark-400">
            No weak keys detected yet. Complete more practice sessions to identify areas for improvement.
          </p>
        )}
      </div>

      {/* Keyboard Heatmap */}
      <KeyboardHeatmap data={heatmapData} />

      {/* Generated Practice Text */}
      {generatedText && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">AI-Generated Practice</h2>
            <span className="text-xs text-dark-500">
              Targeting: {generatedText.targetKeys.map((k) => k.toUpperCase()).join(', ')}
            </span>
          </div>

          <div className="p-4 bg-dark-700 rounded-lg font-mono text-lg leading-relaxed">
            {generatedText.text}
          </div>

          <div className="flex justify-between mt-4">
            <button
              onClick={startPractice}
              className="btn-primary flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Start Practice
            </button>
            <button
              onClick={generatePracticeText}
              disabled={isLoading}
              className="btn-ghost flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
          </div>
        </motion.div>
      )}

      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card p-4 border border-red-500/30 bg-red-500/10"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <p className="text-red-300">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Tips */}
      <div className="card p-6 bg-gradient-to-r from-dark-800 to-dark-700">
        <h2 className="text-lg font-semibold mb-4">💡 Tips for Improvement</h2>
        <ul className="space-y-2 text-dark-300">
          <li>• Practice weak keys in isolation before combining them</li>
          <li>• Focus on accuracy first, speed will follow naturally</li>
          <li>• Keep your fingers on the home row between keystrokes</li>
          <li>• Take short breaks to prevent muscle fatigue</li>
          <li>• Use the keyboard heatmap to track your progress</li>
        </ul>
      </div>
    </div>
  );
}
