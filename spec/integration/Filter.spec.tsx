import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { TaskList } from 'src/modules/TaskList'
import taskListReducer from 'src/store/taskSlice'

beforeEach(() => {
  jest.useRealTimers()
})

export function renderWithPreloaded(preloadedList: any[]) {
  const store = configureStore({
    reducer: { taskList: taskListReducer },
    preloadedState: {
      taskList: { list: preloadedList, notification: '' },
    },
  })

  return {
    ...render(
      <Provider store={store}>
        <TaskList />
      </Provider>
    ),
    store,
  }
}

describe('Список задач', () => {
  it('с включенным фильтром', async () => {
    const user = userEvent.setup()
    const initial = [
      { id: '1', header: 'Task 1', done: false },
      { id: '2', header: 'Task 2', done: true },
    ]

    renderWithPreloaded(initial)

    expect(screen.getAllByTestId('task-item')).toHaveLength(2)

    const filterButton = screen.getByRole('button', {
      name: /Показать невыполненные/i,
    })
    expect(filterButton).toBeInTheDocument()

    await user.click(filterButton)
    expect(screen.getAllByTestId('task-item')).toHaveLength(1)
    expect(screen.getByText(/Task 1/)).toBeInTheDocument()
  })

  it('с выключенным фильтром', async () => {
    const user = userEvent.setup()
    const initial = [
      { id: '1', header: 'Task 1', done: false },
      { id: '2', header: 'Task 2', done: true },
    ]

    renderWithPreloaded(initial)

    expect(screen.getAllByTestId('task-item')).toHaveLength(2)

    const filterButton = screen.getByRole('button', {
      name: /Показать невыполненные/i,
    })
    expect(filterButton).toBeInTheDocument()

    await user.dblClick(filterButton)
    expect(screen.getAllByTestId('task-item')).toHaveLength(2)
  })

  it('с пустым списком', () => {
    const initial: any[] = []

    renderWithPreloaded(initial)

    const emptyElement = screen.getByText(/Вы пока не создали ни одной задачи/i)

    expect(screen.queryAllByTestId('task-item')).toHaveLength(0)
    expect(emptyElement).toBeInTheDocument()
  })
})
