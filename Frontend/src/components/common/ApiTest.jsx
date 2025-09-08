import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ApiTest = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const testConnection = async () => {
    setLoading(true);
    try {
      // Test a simple endpoint
      const response = await api.get('/test');
      setResult({ success: true, data: response.data });
      toast.success('API connection successful!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Connection failed';
      setResult({ success: false, error: errorMsg });
      toast.error(`API connection failed: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">API Connection Test</h3>
      
      <button
        onClick={testConnection}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test API Connection'}
      </button>

      {result && (
        <div className="mt-4 p-3 rounded border">
          <h4 className="font-medium mb-2">
            Result: {result.success ? '✅ Success' : '❌ Failed'}
          </h4>
          <pre className="text-sm bg-gray-100 p-2 rounded overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ApiTest;