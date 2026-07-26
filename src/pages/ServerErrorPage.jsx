import { Link } from 'react-router-dom'
import Button from '../components/Button'

export default function ServerErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-6xl font-bold text-gray-300">500</p>
        <h1 className="mt-4 text-lg font-semibold text-gray-900">Server error</h1>
        <p className="mt-1 text-sm text-gray-500">Something went wrong on our end. Please try again later.</p>
        <div className="mt-6">
          <Link to="/">
            <Button variant="outline">&larr; Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
