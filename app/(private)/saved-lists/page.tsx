import React, { Suspense } from 'react'
import { SavedListPage } from './data'
import { Metadata } from 'next'
import { MainLayout } from '@/components/layout/MainLayout'
import { Loader } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Saved Lists',
  description: 'View and manage your saved lists.',
}

export default function page() {
  return (
    <MainLayout>
      <Suspense
        fallback={
          <div className="p-4 w-full mx-auto flex justify-center items-center h-full">
            <Loader className="animate-spin mx-auto" />
          </div>
        }
      >
        <SavedListPage />
      </Suspense>
    </MainLayout>
  )
}
