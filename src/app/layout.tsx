import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import clsx from 'clsx'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'EduVerse - Inclusive Classroom',
  description: 'Real-Time Inclusive Classroom Interface',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={clsx(inter.className, "bg-slate-950 text-slate-50 min-h-screen")}>
        {children}
      </body>
    </html>
  )
}
