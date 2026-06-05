import { useEffect, useMemo, useState } from 'react'
import './App.css'

const TODO_STORAGE_KEY = 'dailyTodoList'
const WEEK_START_STORAGE_KEY = 'dailyTodoWeekStart'

const FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
]

function createTodoId() {
  return `${Date.now()}-${crypto.randomUUID()}`
}

function formatDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)

  return new Date(year, month - 1, day)
}

function formatDateLabel(date) {
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
}

function getStartOfWeek(date) {
  const day = date.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day

  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + mondayOffset)
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function isSameDate(firstDate, secondDate) {
  return formatDateKey(firstDate) === formatDateKey(secondDate)
}

function loadTodos() {
  try {
    const savedTodos = localStorage.getItem(TODO_STORAGE_KEY)

    return savedTodos ? JSON.parse(savedTodos) : []
  } catch {
    return []
  }
}

function loadWeekStartDate() {
  const today = new Date()

  try {
    const savedWeekStart = localStorage.getItem(WEEK_START_STORAGE_KEY)

    return savedWeekStart ? parseDateKey(savedWeekStart) : getStartOfWeek(today)
  } catch {
    return getStartOfWeek(today)
  }
}

function loadSelectedDate() {
  try {
    const savedWeekStart = localStorage.getItem(WEEK_START_STORAGE_KEY)

    return savedWeekStart ? parseDateKey(savedWeekStart) : new Date()
  } catch {
    return new Date()
  }
}

function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [todoText, setTodoText] = useState('')
  const [message, setMessage] = useState('')
  const [isSuccessMessage, setIsSuccessMessage] = useState(false)
  const [filter, setFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState(loadSelectedDate)
  const [weekStartDate, setWeekStartDate] = useState(loadWeekStartDate)
  const [editingTodoId, setEditingTodoId] = useState(null)
  const [editingText, setEditingText] = useState('')

  const selectedDateKey = formatDateKey(selectedDate)
  const today = new Date()

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStartDate, index)),
    [weekStartDate],
  )

  const todoCountByDate = useMemo(() => {
    return todos.reduce((counts, todo) => {
      counts[todo.date] = (counts[todo.date] ?? 0) + 1

      return counts
    }, {})
  }, [todos])

  const visibleTodos = useMemo(() => {
    const dailyTodos = todos.filter((todo) => todo.date === selectedDateKey)

    if (filter === 'active') {
      return dailyTodos.filter((todo) => !todo.completed)
    }

    if (filter === 'completed') {
      return dailyTodos.filter((todo) => todo.completed)
    }

    return dailyTodos
  }, [filter, selectedDateKey, todos])

  useEffect(() => {
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem(WEEK_START_STORAGE_KEY, formatDateKey(weekStartDate))
  }, [weekStartDate])

  function showMessage(nextMessage, isSuccess = false) {
    setMessage(nextMessage)
    setIsSuccessMessage(isSuccess)
  }

  function selectDate(date) {
    const nextDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    setSelectedDate(nextDate)
    setWeekStartDate(getStartOfWeek(nextDate))
    setEditingTodoId(null)
  }

  function moveWeek(weekDifference) {
    const nextWeekStart = addDays(weekStartDate, weekDifference * 7)

    setWeekStartDate(nextWeekStart)
    setSelectedDate(nextWeekStart)
    setEditingTodoId(null)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedText = todoText.trim()

    if (!trimmedText) {
      showMessage('Todo 내용을 입력한 뒤 추가해 주세요.')
      return
    }

    setTodos((currentTodos) => [
      ...currentTodos,
      {
        id: createTodoId(),
        text: trimmedText,
        completed: false,
        date: selectedDateKey,
      },
    ])
    setTodoText('')
    showMessage('Todo가 추가됐어요.', true)
  }

  function toggleTodoComplete(todoId) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  function deleteTodo(todoId) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== todoId))
    setEditingTodoId(null)
    showMessage('Todo가 삭제됐어요.', true)
  }

  function startEditing(todo) {
    setEditingTodoId(todo.id)
    setEditingText(todo.text)
    showMessage('')
  }

  function cancelEditing() {
    setEditingTodoId(null)
    setEditingText('')
  }

  function saveEditing(todoId) {
    const trimmedText = editingText.trim()

    if (!trimmedText) {
      showMessage('수정할 내용은 비워둘 수 없어요.')
      return
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) => (todo.id === todoId ? { ...todo, text: trimmedText } : todo)),
    )
    setEditingTodoId(null)
    setEditingText('')
    showMessage('Todo가 수정됐어요.', true)
  }

  return (
    <main className="todo-app">
      <header className="todo-header">
        <p className="eyebrow">Productivity</p>
        <h1 id="app-title">Todo App</h1>
        <p className="description">오늘 해야 할 일을 간단하게 정리하세요.</p>
      </header>

      <section className="todo-panel" aria-labelledby="app-title">
        <div className="date-navigator" aria-label="주차 이동">
          <button
            type="button"
            className="date-button"
            id="previous-week-button"
            onClick={() => moveWeek(-1)}
          >
            이전 주
          </button>
          <p className="selected-date" id="selected-date" aria-live="polite">
            {formatDateLabel(selectedDate)}
          </p>
          <button
            type="button"
            className="date-button"
            id="next-week-button"
            onClick={() => moveWeek(1)}
          >
            다음 주
          </button>
        </div>

        <div className="week-view" id="week-view" aria-label="주간 날짜 목록">
          {weekDates.map((date) => {
            const dateKey = formatDateKey(date)
            const isToday = isSameDate(date, today)
            const isSelected = isSameDate(date, selectedDate)

            return (
              <button
                type="button"
                key={dateKey}
                onClick={() => selectDate(date)}
                className={[
                  'week-day-button',
                  isToday ? 'today' : '',
                  isSelected ? 'selected' : '',
                ].join(' ')}
              >
                <span className="week-day-name">
                  {date.toLocaleDateString('ko-KR', { weekday: 'short' })}
                </span>
                <span className="week-day-number">{date.getDate()}</span>
                <span className="week-todo-count">{todoCountByDate[dateKey] ?? 0}개</span>
              </button>
            )
          })}
        </div>

        <form className="todo-form" id="todo-form" onSubmit={handleSubmit} noValidate>
          <label className="sr-only" htmlFor="todo-input">
            새 Todo 입력
          </label>
          <input
            type="text"
            id="todo-input"
            className="todo-input"
            placeholder="할 일을 입력하세요"
            autoComplete="off"
            value={todoText}
            onChange={(event) => setTodoText(event.target.value)}
          />
          <button type="submit" className="add-button">
            추가
          </button>
        </form>

        <p
          className={['message', isSuccessMessage ? 'success' : ''].join(' ')}
          id="todo-message"
          aria-live="polite"
        >
          {message}
        </p>

        <div className="filter-tabs" aria-label="Todo 상태 필터">
          {FILTERS.map((filterOption) => (
            <button
              type="button"
              key={filterOption.value}
              className={['filter-tab', filter === filterOption.value ? 'active' : ''].join(' ')}
              data-filter={filterOption.value}
              onClick={() => setFilter(filterOption.value)}
            >
              {filterOption.label}
            </button>
          ))}
        </div>

        <ul className="todo-list" id="todo-list" aria-label="Todo 목록">
          {visibleTodos.map((todo) => {
            const isEditing = editingTodoId === todo.id

            return (
              <li
                key={todo.id}
                className={['todo-item', todo.completed ? 'completed' : ''].join(' ')}
              >
                {isEditing ? (
                  <input
                    type="text"
                    className="todo-input edit-input"
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    autoFocus
                  />
                ) : (
                  <span className="todo-text">{todo.text}</span>
                )}

                <div className="todo-actions">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        className="todo-action-button save-button"
                        onClick={() => saveEditing(todo.id)}
                      >
                        저장
                      </button>
                      <button
                        type="button"
                        className="todo-action-button cancel-button"
                        onClick={cancelEditing}
                      >
                        취소
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="todo-action-button edit-button"
                        onClick={() => startEditing(todo)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="todo-action-button complete-button"
                        onClick={() => toggleTodoComplete(todo.id)}
                      >
                        {todo.completed ? '취소' : '완료'}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="todo-action-button delete-button"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    삭제
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}

export default App
