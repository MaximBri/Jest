import { render } from '@testing-library/react'
import { List } from 'src/components/List'
import { NewTaskBar } from 'src/modules/NewTaskBar'
import { RootState } from 'src/store/configureStore'
import { canAddTask } from 'src/store/taskSlice'
import { JestStoreProvider } from '../utils/JestStoreProvider'

jest.mock('src/store/taskSlice'),
  () => {
    const taskSlice = jest.requireActual('src/store/taskSlice')
    return {
      ...taskSlice,
      uncompleteCount: jest.fn(() => 10),
    }
  }

it('отображение списка задач', () => {
  const onDelete = jest.fn()
  const onToggle = jest.fn()

  const items: Task[] = [
    {
      id: '1',
      header: 'купить хлеб',
      done: false,
    },
    {
      id: '2',
      header: 'купить молоко',
      done: false,
    },
    {
      id: '3',
      header: 'выгулять собаку',
      done: true,
    },
  ]

  const { rerender, asFragment } = render(
    <List items={items} onDelete={onDelete} onToggle={onToggle} />
  )
  const firstRender = asFragment()

  items.pop()

  rerender(<List items={items} onDelete={onDelete} onToggle={onToggle} />)
  const secondRender = asFragment()

  expect(firstRender).toMatchDiffSnapshot(secondRender)
})

it('Список содержит не больше 10 невыполненных задач', () => {
  const { getByRole } = render(<NewTaskBar />, {
    wrapper: JestStoreProvider,
  })

  const buttonElement = getByRole('button', { name: /добавить задачу/i })

  expect(buttonElement).toBeDisabled()
})

it('Проверка селектора canAddTask', () => {
  const makeState = (tasks: { done: boolean }[]): RootState => ({
    taskList: {
      list: tasks.map((task, index) => ({
        id: String(index),
        header: `Task ${index}`,
        ...task,
      })),
      notification: '',
    },
  })

  const trueState = makeState(Array(9).fill({ done: false }))
  expect(canAddTask(trueState)).toBe(true)

  const falseState = makeState(Array(11).fill({ done: false }))
  expect(canAddTask(falseState)).toBe(false)
})
