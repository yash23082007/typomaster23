/**
 * DropZone Component - Drag & Drop File Reader
 * 
 * Allows users to drag .txt, .pdf, or paste text to start a custom typing test.
 * Features:
 * - HTML5 Drag and Drop API
 * - FileReader for client-side parsing
 * - PDF.js integration for PDF support
 * - Clipboard paste support
 */

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, File, X, Clipboard, AlertCircle } from 'lucide-react';

// ==================== Types ====================

interface DropZoneProps {
  onTextReady: (text: string, filename?: string) => void;
  maxLength?: number;
  minLength?: number;
  className?: string;
  children?: React.ReactNode;
}

interface DropState {
  isDragging: boolean;
  isProcessing: boolean;
  error: string | null;
  filename: string | null;
}

// ==================== Utility Functions ====================

/**
 * Extract text from a plain text file
 */
async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/**
 * Extract text from a PDF file using pdf.js
 * Falls back to basic extraction if pdf.js not available
 */
async function readPdfFile(file: File): Promise<string> {
  // Check if pdf.js is available globally
  const pdfjsLib = (window as any).pdfjsLib;
  
  if (!pdfjsLib) {
    throw new Error('PDF support requires pdf.js library. Please upload a .txt file instead.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ');
    fullText += pageText + ' ';
  }
  
  return fullText.trim();
}

/**
 * Clean and normalize extracted text
 */
function normalizeText(text: string): string {
  return text
    // Replace multiple whitespace with single space
    .replace(/\s+/g, ' ')
    // Remove control characters except newlines
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Normalize quotes
    .replace(/[""]/g, '"')
    .replace(/['']/g, "'")
    // Trim
    .trim();
}

/**
 * Validate text for typing practice
 */
function validateText(text: string, minLength: number, maxLength: number): string | null {
  if (text.length < minLength) {
    return `Text is too short. Minimum ${minLength} characters required.`;
  }
  if (text.length > maxLength) {
    return `Text is too long. Maximum ${maxLength} characters allowed.`;
  }
  // Check for non-typeable characters
  const invalidChars = text.match(/[^\x20-\x7E\n]/g);
  if (invalidChars && invalidChars.length > text.length * 0.1) {
    return 'Text contains too many special characters that cannot be typed.';
  }
  return null;
}

// ==================== Component ====================

export function DropZone({
  onTextReady,
  maxLength = 5000,
  minLength = 50,
  className = '',
  children,
}: DropZoneProps) {
  const [state, setState] = useState<DropState>({
    isDragging: false,
    isProcessing: false,
    error: null,
    filename: null,
  });
  
  const inputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [pasteText, setPasteText] = useState('');

  // Handle file processing
  const processFile = useCallback(async (file: File) => {
    setState(s => ({ ...s, isProcessing: true, error: null, filename: file.name }));
    
    try {
      let text: string;
      
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        text = await readPdfFile(file);
      } else if (
        file.type === 'text/plain' || 
        file.name.endsWith('.txt') ||
        file.name.endsWith('.md')
      ) {
        text = await readTextFile(file);
      } else {
        throw new Error('Unsupported file type. Please use .txt or .pdf files.');
      }
      
      const normalizedText = normalizeText(text);
      const validationError = validateText(normalizedText, minLength, maxLength);
      
      if (validationError) {
        throw new Error(validationError);
      }
      
      // Truncate if needed
      const finalText = normalizedText.slice(0, maxLength);
      
      setState(s => ({ ...s, isProcessing: false }));
      onTextReady(finalText, file.name);
      
    } catch (error) {
      setState(s => ({
        ...s,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'Failed to process file',
      }));
    }
  }, [maxLength, minLength, onTextReady]);

  // Drag event handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState(s => ({ ...s, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragging to false if leaving the dropzone entirely
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setState(s => ({ ...s, isDragging: false }));
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState(s => ({ ...s, isDragging: false }));

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  // File input handler
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    // Reset input
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [processFile]);

  // Paste handler
  const handlePasteSubmit = useCallback(() => {
    const normalizedText = normalizeText(pasteText);
    const validationError = validateText(normalizedText, minLength, maxLength);
    
    if (validationError) {
      setState(s => ({ ...s, error: validationError }));
      return;
    }
    
    const finalText = normalizedText.slice(0, maxLength);
    setPasteText('');
    setShowPasteArea(false);
    onTextReady(finalText, 'pasted-text');
  }, [pasteText, minLength, maxLength, onTextReady]);

  // Global paste handler
  const handleGlobalPaste = useCallback((e: ClipboardEvent) => {
    // Only handle if not in an input
    if (document.activeElement?.tagName === 'INPUT' || 
        document.activeElement?.tagName === 'TEXTAREA') {
      return;
    }
    
    const text = e.clipboardData?.getData('text');
    if (text && text.length >= minLength) {
      const normalizedText = normalizeText(text);
      const validationError = validateText(normalizedText, minLength, maxLength);
      
      if (!validationError) {
        onTextReady(normalizedText.slice(0, maxLength), 'clipboard');
      }
    }
  }, [minLength, maxLength, onTextReady]);

  // Set up global paste listener
  React.useEffect(() => {
    document.addEventListener('paste', handleGlobalPaste);
    return () => document.removeEventListener('paste', handleGlobalPaste);
  }, [handleGlobalPaste]);

  const clearError = () => setState(s => ({ ...s, error: null }));

  return (
    <div className={`relative ${className}`}>
      {/* Main Drop Zone */}
      <motion.div
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed
          transition-all duration-300 cursor-pointer
          ${state.isDragging 
            ? 'border-accent-primary bg-accent-primary/10 scale-[1.02]' 
            : 'border-dark-600 hover:border-dark-500 bg-dark-800/50'
          }
          ${state.isProcessing ? 'pointer-events-none opacity-60' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        whileHover={{ scale: state.isDragging ? 1.02 : 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md,.pdf,text/plain,application/pdf"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Content */}
        <div className="p-8 text-center">
          <AnimatePresence mode="wait">
            {state.isProcessing ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-12 h-12 border-4 border-accent-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-dark-300">Processing {state.filename}...</p>
              </motion.div>
            ) : state.isDragging ? (
              <motion.div
                key="dragging"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <Upload className="w-16 h-16 text-accent-primary" />
                </motion.div>
                <p className="text-xl font-semibold text-white">Drop to start typing!</p>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4"
              >
                {children || (
                  <>
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-dark-700 rounded-xl">
                        <FileText className="w-8 h-8 text-blue-400" />
                      </div>
                      <div className="p-4 bg-dark-700 rounded-xl">
                        <File className="w-8 h-8 text-red-400" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-lg font-medium text-white">
                        Drop a file or click to upload
                      </p>
                      <p className="text-dark-400 text-sm">
                        Supports .txt and .pdf files ({minLength}-{maxLength} characters)
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-dark-500">
                      <div className="h-px flex-1 bg-dark-600" />
                      <span className="text-sm">or</span>
                      <div className="h-px flex-1 bg-dark-600" />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPasteArea(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-dark-300 transition-colors"
                    >
                      <Clipboard className="w-4 h-4" />
                      Paste text
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Error Toast */}
      <AnimatePresence>
        {state.error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute -bottom-16 left-0 right-0 mx-auto max-w-md"
          >
            <div className="flex items-center gap-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm flex-1">{state.error}</p>
              <button onClick={clearError} className="p-1 hover:bg-red-500/20 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Paste Modal */}
      <AnimatePresence>
        {showPasteArea && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4"
            onClick={() => setShowPasteArea(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-dark-800 rounded-2xl border border-dark-700 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Paste Your Text</h3>
                <button
                  onClick={() => setShowPasteArea(false)}
                  className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-dark-400" />
                </button>
              </div>
              
              <textarea
                ref={textAreaRef}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste your text here..."
                className="w-full h-64 p-4 bg-dark-900 border border-dark-600 rounded-xl text-white placeholder-dark-500 resize-none focus:outline-none focus:border-accent-primary"
                autoFocus
              />
              
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-dark-400">
                  {pasteText.length} / {maxLength} characters
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPasteArea(false)}
                    className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasteSubmit}
                    disabled={pasteText.length < minLength}
                    className="px-6 py-2 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Start Typing
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DropZone;
