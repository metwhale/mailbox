"use client";

import { useRouter } from "next/navigation";

export default function AccountPage() {
  const router = useRouter();

  const handleSkip = () => {
    router.push("/setup/complete");
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6">
      <h2 className="text-2xl font-bold mb-2">添加邮箱账户</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        添加您的第一个邮箱账户，或稍后在设置中添加
      </p>

      <div className="space-y-4">
        {/* Placeholder for email account form */}
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center">
          <div className="text-4xl mb-4">📧</div>
          <h3 className="text-lg font-medium mb-2">邮箱配置</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
            您可以稍后在系统设置中添加邮箱账户
          </p>
          <p className="text-xs text-gray-400">
            支持 Gmail、Outlook、QQ邮箱、163邮箱等
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium py-2 px-4 rounded-md transition-colors"
          >
            上一步
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
          >
            跳过，稍后添加
          </button>
        </div>
      </div>
    </div>
  );
}
