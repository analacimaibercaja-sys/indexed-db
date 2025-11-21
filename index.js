var db = null;
var openOrCreateDB = window.indexedDB.open('todo_db', 1);
openOrCreateDB.addEventListener('error', function () { return console.error('Error opening DB'); });
openOrCreateDB.addEventListener('success', function () {
    console.log('Successfully opened DB');
    db = openOrCreateDB.result;
    showTodos();
});
openOrCreateDB.addEventListener('upgradeneeded', function (init) {
    db = init.target.result;
    db.onerror = function () {
        console.error('Error loading database.');
    };
    var table = db.createObjectStore('todo_tb', { keyPath: 'id', autoIncrement: true });
    table.createIndex('title', 'title', { unique: false });
    table.createIndex('desc', 'desc', { unique: false });
});
var todos = document.querySelector('ol');
var form = document.querySelector('form');
var todoTitle = document.querySelector('#title');
var todoDesc = document.querySelector('#desc');
var submit = document.querySelector('button');
form.addEventListener('submit', addTodo);
function addTodo(e) {
    e.preventDefault();
    var newTodo = { title: todoTitle.value, body: todoDesc.value };
    var transaction = db.transaction(['todo_tb'], 'readwrite');
    var objectStore = transaction.objectStore('todo_tb');
    var query = objectStore.add(newTodo);
    query.addEventListener('success', function () {
        todoTitle.value = '';
        todoDesc.value = '';
    });
    transaction.addEventListener('complete', function () {
        showTodos();
    });
    transaction.addEventListener('error', function () { return console.log('Transaction error'); });
}
function showTodos() {
    while (todos.firstChild) {
        todos.removeChild(todos.firstChild);
    }
    var objectStore = db.transaction('todo_tb').objectStore('todo_tb');
    objectStore.openCursor().addEventListener('success', function (e) {
        var pointer = e.target.result;
        if (pointer) {
            var listItem = document.createElement('li');
            var h3 = document.createElement('h3');
            var pg = document.createElement('p');
            listItem.appendChild(h3);
            listItem.appendChild(pg);
            todos.appendChild(listItem);
            h3.textContent = pointer.value.title;
            pg.textContent = pointer.value.body;
            listItem.setAttribute('data-id', pointer.value.id.toString());
            var deleteBtn = document.createElement('button');
            listItem.appendChild(deleteBtn);
            deleteBtn.textContent = 'Remove';
            deleteBtn.addEventListener('click', deleteItem);
            pointer.continue();
        }
        else {
            if (!todos.firstChild) {
                var listItem = document.createElement('li');
                listItem.textContent = 'No Todo.';
                todos.appendChild(listItem);
            }
            console.log('Todos all shown');
        }
    });
}
function deleteItem(e) {
    var parentElement = e.target.parentElement;
    var todoId = Number(parentElement.getAttribute('data-id'));
    var transaction = db.transaction(['todo_tb'], 'readwrite');
    var objectStore = transaction.objectStore('todo_tb');
    objectStore.delete(todoId);
    transaction.addEventListener('complete', function () {
        parentElement.remove();
        alert("Todo with id of ".concat(todoId, " deleted"));
        console.log("Todo:".concat(todoId, " deleted."));
        if (!todos.firstChild) {
            var listItem = document.createElement('li');
            listItem.textContent = 'No Todo.';
            todos.appendChild(listItem);
        }
    });
    transaction.addEventListener('error', function () { return console.log('Transaction error'); });
}
