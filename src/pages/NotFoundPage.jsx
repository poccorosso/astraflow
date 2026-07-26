import { Link } from 'react-router-dom'
import Button from '../components/Button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-6xl font-bold text-gray-300">404</p>
        <h1 className="mt-4 text-lg font-semibold text-gray-900">Page not found</h1>
        <p className="mt-1 text-sm text-gray-500">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6">
          <Link to="/">
            <Button variant="outline">&larr; Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
