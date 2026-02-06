export default function MailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">📧 邮箱聚合系统</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          邮件界面即将上线
        </p>
        <a
          href="/admin"
          className="inline-flex items-center justify-center rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          前往设置
        </a>
      </div>
    </div>
  );
}
