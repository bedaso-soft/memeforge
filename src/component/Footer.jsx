import React from 'react'

const Footer = () => {
  return (
    <div className="bg-gray-800 text-white text-center py-4 mt-0 w-full  flex flex-col items-center justify-center">
      <p className="text-sm">
        &copy; {new Date().getFullYear()} MemeForge. All rights reserved.
      </p>
      <p className="text-xs text-gray-400 mt-1">
        Made with ❤️ by Bedasodersu
      </p>

    </div>
  )
}

export default Footer