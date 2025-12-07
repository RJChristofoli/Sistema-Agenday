import React from 'react'

interface WelcomeCardProps {
  title: string
  description: string
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  title,
  description,
}) => {
  return (
    <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
      <h1 className="text-4xl font-bold text-center mb-8">{title}</h1>
      <p className="text-center text-gray-600">{description}</p>
    </div>
  )
}

