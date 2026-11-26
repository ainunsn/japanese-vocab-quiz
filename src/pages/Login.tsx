import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()

  const handleLogin = () => {
    // fake login
    localStorage.setItem('token', 'demo-token')

    navigate('/')
  }

  return (
    <div
      className='min-h-screen bg-black
      text-white flex items-center justify-center p-6'
    >
      <div className='w-full max-w-sm'>

        <button
          onClick={handleLogin}
          className='mt-8 w-full h-14 rounded-2xl
          bg-white text-black font-semibold'
        >
          Login
        </button>
      </div>
    </div>
  )
}