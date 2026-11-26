export default function Home() {
  const logout = () => {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }
  return (
    <div
      className='min-h-screen bg-black
      text-white flex items-center justify-center p-6'
    >
      <div className='w-full max-w-sm'>

        <button
          onClick={logout}
          className='mt-8 w-full h-14 rounded-2xl
          bg-white text-black font-semibold'
        >
          Logout
        </button>
      </div>
    </div>
  )
}
