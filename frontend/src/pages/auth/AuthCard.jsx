export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="card w-full max-w-sm p-6">
        <p className="mb-4 text-xs font-medium text-gray-500">Interior Designer Management System</p>
        <h1>{title}</h1>
        {subtitle ? <p className="mt-1 mb-5 text-gray-500">{subtitle}</p> : <div className="mb-5" />}
        {children}
      </div>
    </div>
  );
}
