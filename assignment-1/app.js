const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const todoMessage = document.querySelector("#todo-message");
const filterTabs = document.querySelectorAll(".filter-tab");
const selectedDateText = document.querySelector("#selected-date");
const previousWeekButton = document.querySelector("#previous-week-button");
const nextWeekButton = document.querySelector("#next-week-button");
const weekView = document.querySelector("#week-view");

const TODO_STORAGE_KEY = "dailyTodoList";

let todos = [];
let currentFilter = "all";
let selectedDate = new Date();

// 현재 시간을 기반으로 각 Todo를 구분할 고유 id를 만듭니다.
function createTodoId() {
  return Date.now().toString();
}

// todos 배열을 JSON 문자열로 변환해 로컬스토리지에 저장합니다.
function saveTodosToLocalStorage() {
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
}

// 로컬스토리지에 저장된 JSON 문자열을 배열로 복원합니다.
function loadTodosFromLocalStorage() {
  const savedTodos = localStorage.getItem(TODO_STORAGE_KEY);

  if (!savedTodos) {
    return [];
  }

  return JSON.parse(savedTodos);
}

// 날짜를 YYYY-MM-DD 형태로 바꿔 Todo 저장과 비교에 사용합니다.
function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 화면에 표시할 날짜 문구를 한국어 형식으로 만듭니다.
function formatDateLabel(date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

// 선택된 날짜가 포함된 주의 월요일 날짜를 계산합니다.
function getStartOfWeek(date) {
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + mondayOffset);
}

// 두 날짜가 같은 연, 월, 일을 가리키는지 확인합니다.
function isSameDate(firstDate, secondDate) {
  return formatDateKey(firstDate) === formatDateKey(secondDate);
}

// 특정 날짜에 저장된 Todo 개수를 계산합니다.
function getTodoCountByDate(date) {
  const dateKey = formatDateKey(date);

  return todos.filter(function (todo) {
    return todo.date === dateKey;
  }).length;
}

// 선택된 날짜 문구를 화면 상단에 반영합니다.
function updateSelectedDateText() {
  selectedDateText.textContent = formatDateLabel(selectedDate);
}

// 현재 선택된 날짜를 기준으로 새 Date 객체를 만들어 주차를 이동합니다.
function moveSelectedWeek(weekDifference) {
  selectedDate = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate() + weekDifference * 7
  );

  updateSelectedDateText();
  renderWeekView();
  renderTodos();
}

// 주간 뷰의 날짜 버튼을 만들고 Todo 개수, 오늘, 선택 상태를 표시합니다.
function createWeekDayButton(date) {
  const button = document.createElement("button");
  const dayName = document.createElement("span");
  const dayNumber = document.createElement("span");
  const todoCount = document.createElement("span");
  const todoCountValue = getTodoCountByDate(date);

  button.type = "button";
  button.className = "week-day-button";
  button.classList.toggle("today", isSameDate(date, new Date()));
  button.classList.toggle("selected", isSameDate(date, selectedDate));

  dayName.className = "week-day-name";
  dayName.textContent = date.toLocaleDateString("ko-KR", { weekday: "short" });

  dayNumber.className = "week-day-number";
  dayNumber.textContent = date.getDate();

  todoCount.className = "week-todo-count";
  todoCount.textContent = `${todoCountValue}개`;

  button.append(dayName, dayNumber, todoCount);
  button.addEventListener("click", function () {
    selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    updateSelectedDateText();
    renderWeekView();
    renderTodos();
  });

  return button;
}

// 선택된 날짜가 속한 주의 월요일부터 일요일까지 화면에 그립니다.
function renderWeekView() {
  const startOfWeek = getStartOfWeek(selectedDate);

  weekView.innerHTML = "";

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const date = new Date(
      startOfWeek.getFullYear(),
      startOfWeek.getMonth(),
      startOfWeek.getDate() + dayIndex
    );

    weekView.appendChild(createWeekDayButton(date));
  }
}

// 안내 메시지를 화면에 표시하고, 성공 메시지 여부에 따라 색상을 바꿉니다.
function showMessage(message, isSuccess = false) {
  todoMessage.textContent = message;
  todoMessage.classList.toggle("success", isSuccess);
}

// 입력창 값을 정리해서 비어 있는 Todo가 생성되지 않도록 합니다.
function getTrimmedInputValue() {
  return todoInput.value.trim();
}

// 새 Todo 객체를 배열에 추가합니다.
function addTodo(text) {
  const newTodo = {
    id: createTodoId(),
    text: text,
    completed: false,
    date: formatDateKey(selectedDate),
  };

  todos.push(newTodo);
  saveTodosToLocalStorage();
  renderWeekView();
}

// 전달받은 id와 일치하는 Todo의 완료 상태를 반대로 바꿉니다.
function toggleTodoComplete(todoId) {
  todos = todos.map(function (todo) {
    if (todo.id === todoId) {
      return {
        ...todo,
        completed: !todo.completed,
      };
    }

    return todo;
  });

  saveTodosToLocalStorage();
}

// prompt로 새 내용을 입력받아 Todo 텍스트를 수정합니다.
function editTodo(todoId) {
  const selectedTodo = todos.find(function (todo) {
    return todo.id === todoId;
  });

  if (!selectedTodo) {
    return;
  }

  const editedText = prompt("수정할 Todo를 입력하세요.", selectedTodo.text);

  if (editedText === null) {
    return;
  }

  const trimmedText = editedText.trim();

  if (!trimmedText) {
    showMessage("수정할 내용은 비워둘 수 없어요.");
    return;
  }

  todos = todos.map(function (todo) {
    if (todo.id === todoId) {
      return {
        ...todo,
        text: trimmedText,
      };
    }

    return todo;
  });

  showMessage("Todo가 수정됐어요.", true);
  saveTodosToLocalStorage();
  renderWeekView();
  renderTodos();
}

// 전달받은 id와 일치하는 Todo를 목록에서 제거합니다.
function deleteTodo(todoId) {
  todos = todos.filter(function (todo) {
    return todo.id !== todoId;
  });

  saveTodosToLocalStorage();
  renderWeekView();
}

// 현재 선택된 필터 값에 맞는 Todo만 반환합니다.
function getFilteredTodos() {
  const selectedDateKey = formatDateKey(selectedDate);
  const selectedDateTodos = todos.filter(function (todo) {
    return todo.date === selectedDateKey;
  });

  if (currentFilter === "active") {
    return selectedDateTodos.filter(function (todo) {
      return !todo.completed;
    });
  }

  if (currentFilter === "completed") {
    return selectedDateTodos.filter(function (todo) {
      return todo.completed;
    });
  }

  return selectedDateTodos;
}

// 선택된 필터 탭에 active 클래스를 적용해 현재 상태를 표시합니다.
function updateFilterTabStyles() {
  filterTabs.forEach(function (tab) {
    const isSelected = tab.dataset.filter === currentFilter;

    tab.classList.toggle("active", isSelected);
  });
}

// 버튼을 만들 때 반복되는 속성 설정을 한 곳에서 처리합니다.
function createActionButton(text, className, clickHandler) {
  const button = document.createElement("button");

  button.type = "button";
  button.textContent = text;
  button.className = `todo-action-button ${className}`;
  button.addEventListener("click", clickHandler);

  return button;
}

// Todo 하나를 li 요소로 변환하고 수정, 완료, 삭제 버튼을 연결합니다.
function createTodoElement(todo) {
  const todoItem = document.createElement("li");
  const todoText = document.createElement("span");
  const todoActions = document.createElement("div");

  todoItem.className = "todo-item";
  todoItem.classList.toggle("completed", todo.completed);

  todoText.className = "todo-text";
  todoText.textContent = todo.text;

  todoActions.className = "todo-actions";
  todoActions.append(
    createActionButton("수정", "edit-button", function () {
      editTodo(todo.id);
    }),
    createActionButton(todo.completed ? "취소" : "완료", "complete-button", function () {
      toggleTodoComplete(todo.id);
      renderWeekView();
      renderTodos();
    }),
    createActionButton("삭제", "delete-button", function () {
      deleteTodo(todo.id);
      showMessage("Todo가 삭제됐어요.", true);
      renderTodos();
    })
  );

  todoItem.append(todoText, todoActions);

  return todoItem;
}

// 선택된 필터와 todos 배열의 현재 상태를 기준으로 목록을 다시 그립니다.
function renderTodos() {
  const filteredTodos = getFilteredTodos();

  todoList.innerHTML = "";

  filteredTodos.forEach(function (todo) {
    todoList.appendChild(createTodoElement(todo));
  });
}

// 폼 제출 시 입력값을 검사한 뒤 Todo를 생성합니다.
function handleTodoSubmit(event) {
  event.preventDefault();

  const todoText = getTrimmedInputValue();

  if (!todoText) {
    showMessage("Todo 내용을 입력한 뒤 추가해 주세요.");
    todoInput.focus();
    return;
  }

  addTodo(todoText);
  todoInput.value = "";
  showMessage("Todo가 추가됐어요.", true);
  renderTodos();
}

// 필터 탭 클릭 시 현재 필터를 바꾸고 목록과 탭 스타일을 갱신합니다.
function handleFilterClick(event) {
  currentFilter = event.target.dataset.filter;

  updateFilterTabStyles();
  renderTodos();
}

todoForm.addEventListener("submit", handleTodoSubmit);
previousWeekButton.addEventListener("click", function () {
  moveSelectedWeek(-1);
});
nextWeekButton.addEventListener("click", function () {
  moveSelectedWeek(1);
});

filterTabs.forEach(function (tab) {
  tab.addEventListener("click", handleFilterClick);
});

todos = loadTodosFromLocalStorage();
updateSelectedDateText();
renderWeekView();
renderTodos();
