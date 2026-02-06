"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BasicPage() {
  const router = useRouter();
  const [appName, setAppName] = useState("邮箱聚合");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!appName.trim()) {
      setError("请输入应用名称");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "basic", appName: appName.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "设置失败");
        return;
      }

      router.push("/setup/account");
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6">
      <h2 className="text-2xl font-bold mb-2">基础设置</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        配置您的邮箱系统基本信息
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="appName"
            className="block text-sm font-medium mb-1"
          >
            应用名称
          </label>
          <input
            type="text"
            id="appName"
            name="appName"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="输入应用名称"
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            此名称将显示在页面标题和登录界面
          </p>
        </div>

        {error && (
          <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium py-2 px-4 rounded-md transition-colors"
          >
            上一步
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-md transition-colors"
          >
            {loading ? "处理中..." : "下一步"}
          </button>
        </div>
      </form>
    </div>
  );
}
