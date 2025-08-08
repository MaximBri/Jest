import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { NewTaskBar } from 'src/modules/NewTaskBar'
import { NotifierContainer } from 'src/modules/NotifierContainer'
import { TaskList } from 'src/modules/TaskList'
import taskListReducer from 'src/store/taskSlice'

beforeEach(() => {
  jest.useRealTimers()
})

const renderWithStore = (preloadedState = {}) => {
  const store = configureStore({
    reducer: { taskList: taskListReducer },
    preloadedState,
  })

  return {
    store,
    ...render(
      <Provider store={store}>
        <NewTaskBar />
        <TaskList />
        <NotifierContainer />
      </Provider>
    ),
  }
}

describe('Оповещение при вополнении задачи', () => {
  it('появляется и содержит заголовок задачи', async () => {
    renderWithStore({
      taskList: {
        list: [{ id: '1', header: 'купить хлеб', done: false }],
        notification: '',
      },
    })

    const checkbox = screen.getByRole('checkbox', { name: /купить хлеб/i })
    await userEvent.click(checkbox)
    expect(await screen.findByText(/завершен/i)).toBeInTheDocument()
  })

  it('одновременно может отображаться только одно', async () => {
    renderWithStore({
      taskList: {
        list: [
          { id: '1', header: 'купить хлеб', done: false },
          { id: '2', header: 'купить молоко', done: false },
        ],
        notification: '',
      },
    })

    const checkbox1 = screen.getByRole('checkbox', { name: /купить хлеб/i })
    const checkbox2 = screen.getByRole('checkbox', { name: /купить молоко/i })

    await userEvent.click(checkbox1)

    expect(
      await screen.findByText(/Задача "купить хлеб" завершена/i)
    ).toBeInTheDocument()

    await userEvent.click(checkbox2)
    const secondNotification = await screen.findByText(
      /Задача "купить молоко" завершена/i
    )
    expect(secondNotification).toBeInTheDocument()

    const notifiers = screen.getAllByText(/Задача "/i)
    expect(notifiers).toHaveLength(1)
    expect(notifiers[0]).toHaveTextContent(/купить молоко/i)
  })
})
