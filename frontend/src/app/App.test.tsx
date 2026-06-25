import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { App } from './App'
import { HomePage } from '../pages/HomePage'

test('renders the home page heading', () => {
  const router = createMemoryRouter([
    {
      path: '/',
      element: <App />,
      children: [{ index: true, element: <HomePage /> }],
    },
  ])

  render(<RouterProvider router={router} />)

  expect(screen.getByRole('heading', { name: 'AI Scaffold' })).toBeInTheDocument()
})
