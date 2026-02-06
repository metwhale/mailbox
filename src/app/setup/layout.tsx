"use client";

import { usePathname } from "next/navigation";

const steps = [
  { id: 1, name: "设置密码", path: "/setup/password" },
  { id: 2, name: "基础设置", path: "/setup/basic" },
  { id: 3, name: "添加邮箱", path: "/setup/account" },
  { id: 4, name: "完成", path: "/setup/complete" },
];

export default function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentStep = steps.findIndex((s) => pathname.startsWith(s.path)) + 1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-4">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-xl font-bold text-center">邮箱聚合系统 - 安装向导</h1>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-4">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex justify-between items-center">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    currentStep > step.id
                      ? "bg-green-500 text-white"
                      : currentStep === step.id
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {currentStep > step.id ? "✓" : step.id}
                </div>
                <span
                  className={`ml-2 text-sm ${
                    currentStep >= step.id
                      ? "text-gray-900 dark:text-gray-100"
                      : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {step.name}
                </span>
                {index < steps.length - 1 && (
                  <div
                    className={`w-12 h-0.5 mx-4 ${
                      currentStep > step.id
                        ? "bg-green-500"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 py-8">
        <div className="max-w-2xl mx-auto px-4">{children}</div>
      </main>
    </div>
  );
}
