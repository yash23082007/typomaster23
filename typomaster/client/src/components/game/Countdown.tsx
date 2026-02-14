import { motion, AnimatePresence } from 'framer-motion';

interface CountdownProps {
  value: number;
}

export default function Countdown({ value }: CountdownProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-900/90 backdrop-blur-md">
      <AnimatePresence mode="wait">
        <motion.div
          key={value}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          {value > 0 ? (
            <motion.span
              className="text-9xl font-bold gradient-text"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 0.5 }}
            >
              {value}
            </motion.span>
          ) : (
            <motion.span
              className="text-6xl font-bold text-accent-primary"
              initial={{ scale: 2 }}
              animate={{ scale: 1 }}
            >
              GO!
            </motion.span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
