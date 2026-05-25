export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen overflow-y-auto flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md px-4">
        {children}
      </div>
    </div>
  )
}