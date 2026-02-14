import { motion } from 'framer-motion';
import { Gauge, Target, TrendingUp, Clock } from 'lucide-react';

interface LiveStatsProps {
  wpm: number;
  accuracy: number;
  consistency: number;
  elapsed: number;
  errors: number;
}

export default function LiveStats({
  wpm,
  accuracy,
  consistency,
  elapsed,
  errors,
}: LiveStatsProps) {
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const stats = [
    {
      label: 'WPM',
      value: wpm,
      icon: Gauge,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
    },
    {
      label: 'Accuracy',
      value: `${accuracy}%`,
      icon: Target,
      color: accuracy >= 95 ? 'text-green-400' : accuracy >= 85 ? 'text-yellow-400' : 'text-red-400',
      bgColor: accuracy >= 95 ? 'bg-green-400/10' : accuracy >= 85 ? 'bg-yellow-400/10' : 'bg-red-400/10',
    },
    {
      label: 'Consistency',
      value: `${consistency}%`,
      icon: TrendingUp,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      label: 'Time',
      value: formatTime(elapsed),
      icon: Clock,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(({ label, value, icon: Icon, color, bgColor }) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${bgColor}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <motion.p
                key={value}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className={`text-2xl font-bold ${color}`}
              >
                {value}
              </motion.p>
              <p className="text-xs text-dark-400 uppercase tracking-wider">
                {label}
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
