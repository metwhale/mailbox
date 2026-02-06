"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CompletePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleComplete = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "complete" }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "完成安装失败");
        return;
      }

      // Redirect to login page
      router.push("/login");
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 text-center">
      <div className="text-6xl mb-4">🎉</div>
      <h2 className="text-2xl font-bold mb-2">安装完成！</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        您的邮箱聚合系统已准备就绪
      </p>

      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-6 text-left">
        <h3 className="font-medium mb-2">接下来您可以：</h3>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <li>✓ 使用刚才设置的密码登录系统</li>
          <li>✓ 在设置中添加您的邮箱账户</li>
          <li>✓ 开始统一管理所有邮件</li>
        </ul>
      </div>

      {error && (
        <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <button
        onClick={handleComplete}
        disabled={loading}
        className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium py-3 px-4 rounded-md transition-colors text-lg"
      >
        {loading ? "处理中..." : "进入系统"}
      </button>
    </div>
  );
}
