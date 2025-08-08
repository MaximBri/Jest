import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Empty } from 'src/components/Empty'
import { List } from 'src/components/List'
import { deleteTask, tasksSelector, toggleTask } from 'src/store/taskSlice'

export const TaskList = () => {
  const items = useSelector(tasksSelector)
  const dispatch = useDispatch()

  const [filterIsActive, setFilterIsActive] = useState<boolean>(false)

  const handleDelete = (id: Task['id']) => {
    dispatch(deleteTask(id))
  }

  const handleToggle = (id: Task['id']) => {
    dispatch(toggleTask(id))
  }

  const filteredItems = filterIsActive
    ? items.filter((item) => !item.done)
    : items

  return filteredItems.length > 0 ? (
    <>
      <button onClick={() => setFilterIsActive(!filterIsActive)}>
        {filterIsActive ? 'Показать все' : 'Показать невыполненные'}
      </button>
      <List
        items={filteredItems}
        onDelete={handleDelete}
        onToggle={handleToggle}
      />
    </>
  ) : (
    <Empty />
  )
}
