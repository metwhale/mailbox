export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">邮箱聚合系统</h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
          多邮箱统一管理，一站式邮件处理
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/setup"
            className="inline-flex items-center justify-center rounded-md bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-medium text-white dark:text-slate-900 shadow transition-colors hover:bg-slate-800 dark:hover:bg-slate-200"
          >
            开始使用
          </a>
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            登录系统
          </a>
        </div>
      </div>
    </main>
  );
}
