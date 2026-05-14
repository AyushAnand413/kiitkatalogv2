'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface UploadFormData {
  subjectId: string;
  year: number;
  paperType: string; // 'midsem', 'endsem', 'quiz', etc.
}

export default function PaperUploadForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<UploadFormData>({
    subjectId: '',
    year: new Date().getFullYear(),
    paperType: 'endsem',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' ? parseInt(value) : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF files are allowed');
        return;
      }
      if (selectedFile.size > 50 * 1024 * 1024) {
        // 50MB limit
        setError('File size must be less than 50MB');
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file || !formData.subjectId) {
      setError('Please select a file and subject');
      return;
    }

    setLoading(true);
    setError(null);
    setProgress(0);

    try {
      // Step 1: Get presigned URL
      const presignedResponse = await fetch('/api/admin/upload/generate-url', {
        method: 'POST',
      });

      if (!presignedResponse.ok) {
        throw new Error('Failed to generate upload URL');
      }

      const { presignedUrl, s3Key } = await presignedResponse.json();

      // Step 2: Upload file directly to R2
      setProgress(50);
      const uploadResponse = await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': 'application/pdf',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file to storage');
      }

      // Step 3: Create paper metadata record
      setProgress(75);
      const paperResponse = await fetch('/api/admin/papers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjectId: formData.subjectId,
          year: formData.year,
          paperType: formData.paperType,
          r2StorageKey: s3Key,
        }),
      });

      if (!paperResponse.ok) {
        throw new Error('Failed to create paper record');
      }

      const paperData = await paperResponse.json();
      setProgress(100);

      // Reset form and redirect or show success
      setFormData({ subjectId: '', year: new Date().getFullYear(), paperType: 'endsem' });
      setFile(null);
      
      // Show success message
      alert('Paper uploaded successfully! Processing will begin shortly.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 border border-zinc-200 rounded-md">
      <h1 className="text-2xl font-bold mb-6 tracking-tight">Upload Paper</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Subject Selection */}
        <div>
          <label htmlFor="subjectId" className="block text-sm font-medium mb-2">
            Subject *
          </label>
          <input
            type="text"
            id="subjectId"
            name="subjectId"
            value={formData.subjectId}
            onChange={handleInputChange}
            placeholder="Subject ID"
            className="w-full px-3 py-2 border border-zinc-200 rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            required
            disabled={loading}
          />
        </div>

        {/* Year Selection */}
        <div>
          <label htmlFor="year" className="block text-sm font-medium mb-2">
            Year *
          </label>
          <input
            type="number"
            id="year"
            name="year"
            value={formData.year}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-zinc-200 rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            required
            disabled={loading}
          />
        </div>

        {/* Paper Type Selection */}
        <div>
          <label htmlFor="paperType" className="block text-sm font-medium mb-2">
            Paper Type *
          </label>
          <select
            id="paperType"
            name="paperType"
            value={formData.paperType}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-zinc-200 rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            required
            disabled={loading}
          >
            <option value="endsem">End Semester</option>
            <option value="midsem">Midterm</option>
            <option value="quiz">Quiz</option>
            <option value="other">Assignment</option>
          </select>
        </div>

        {/* File Upload */}
        <div>
          <label htmlFor="file" className="block text-sm font-medium mb-2">
            PDF File *
          </label>
          <input
            type="file"
            id="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="w-full px-3 py-2 border border-zinc-200 rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            required
            disabled={loading}
          />
          {file && (
            <p className="text-xs text-zinc-600 mt-1">
              Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>

        {/* Progress Bar */}
        {progress > 0 && (
          <div className="w-full bg-zinc-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !file}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-75"
        >
          {loading ? `Uploading... ${progress}%` : 'Upload Paper'}
        </button>
      </form>
    </div>
  );
}
